import { useState, useEffect } from "react";
import { createPublicClient, http, defineChain, parseAbiItem } from "viem";

export type Mood = "SLEEPING" | "HAPPY" | "ENERGIZED" | "SCARED" | "EXCITED";

export interface CreatureState {
  mood: Mood;
  energy: number;
  lastUpdated: number;
  trigger: string;
  eventCount: number;
}

export interface EventLog {
  mood: Mood;
  trigger: string;
  time: string;
  energy: number;
}

const MOODS: Mood[] = ["SLEEPING", "HAPPY", "ENERGIZED", "SCARED", "EXCITED"];

const somnia = defineChain({
  id: 50312,
  name: "Somnia Testnet",
  nativeCurrency: { name: "STT", symbol: "STT", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://dream-rpc.somnia.network"] },
  },
});

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;

const ABI = [
  parseAbiItem("function getCreature() view returns ((uint8 mood, uint256 energy, uint256 lastUpdated, uint256 eventCount, string lastTrigger))"),
  parseAbiItem("event CreatureStateChanged(uint8 mood, uint256 energy, uint256 timestamp, string trigger)"),
];

const moodEmoji: Record<Mood, string> = {
  SLEEPING: "💤",
  HAPPY: "🟢",
  ENERGIZED: "⚡",
  SCARED: "😱",
  EXCITED: "🎉",
};

export function useChainPulse() {
  const [state, setState] = useState<CreatureState>({
    mood: "SLEEPING",
    energy: 50,
    lastUpdated: Date.now(),
    trigger: "startup",
    eventCount: 0,
  });
  const [events, setEvents] = useState<EventLog[]>([]);
  const [loading, setLoading] = useState(true);

  const client = createPublicClient({
    chain: somnia,
    transport: http(),
  });

  // Fetch initial state
  useEffect(() => {
    async function fetchState() {
      try {
        const data = await client.readContract({
          address: CONTRACT_ADDRESS,
          abi: ABI,
          functionName: "getCreature",
        }) as any;

        setState({
          mood: MOODS[Number(data.mood)],
          energy: Number(data.energy),
          lastUpdated: Number(data.lastUpdated) * 1000,
          trigger: data.lastTrigger,
          eventCount: Number(data.eventCount),
        });
      } catch (err) {
        console.error("Failed to fetch creature state:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchState();
  }, []);

  // Poll for new events every 3 seconds (Reactivity SDK will replace this)
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const data = await client.readContract({
          address: CONTRACT_ADDRESS,
          abi: ABI,
          functionName: "getCreature",
        }) as any;

        const newMood = MOODS[Number(data.mood)];
        const newEnergy = Number(data.energy);
        const newTrigger = data.lastTrigger;
        const newCount = Number(data.eventCount);

        setState(prev => {
          if (prev.eventCount !== newCount) {
            // New event detected!
            setEvents(prevEvents => [{
              mood: newMood,
              trigger: newTrigger,
              time: new Date().toLocaleTimeString(),
              energy: newEnergy,
            }, ...prevEvents.slice(0, 19)]);
          }
          return {
            mood: newMood,
            energy: newEnergy,
            lastUpdated: Number(data.lastUpdated) * 1000,
            trigger: newTrigger,
            eventCount: newCount,
          };
        });
      } catch (err) {
        console.error("Poll error:", err);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return { state, events, loading, moodEmoji };
}
