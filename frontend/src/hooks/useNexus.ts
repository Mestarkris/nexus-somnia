import { useState, useEffect } from "react";
import { createPublicClient, createWalletClient, custom, http, defineChain, parseAbi } from "viem";

export type Mood    = "SLEEPING" | "HAPPY" | "ENERGIZED" | "SCARED" | "EXCITED" | "EVOLVING";
export type Faction = "BLUE" | "RED" | "GREEN" | "GOLD";

export interface Creature {
  owner: string; name: string; faction: Faction;
  energy: number; mood: Mood; level: number;
  xp: number; xpToNextLevel: number;
  eventCount: number; lastUpdated: number;
  dna: string; alive: boolean; lastTrigger: string;
  pokesReceived: number; pokesGiven: number;
  timesShielded: number; feedCount: number;
  battlesWon: number; battlesLost: number; trainCount: number;
}

export interface GodCreature {
  mood: Mood; energy: number; level: number;
  totalFeedings: number; lastUpdated: number; lastEvent: string;
}

export interface FactionStats {
  totalEnergy: bigint; memberCount: bigint; points: bigint; wins: bigint;
}

export interface ArenaEvent {
  type: string; time: string; mood: Mood;
}

export interface Taunt {
  from: string; to: string; message: string; timestamp: number;
}

export interface Achievement {
  firstRegistered: boolean; survived10Pokes: boolean;
  fed50Times: boolean; reached10Level: boolean;
  witnessedWhale: boolean; placedBounty: boolean;
  wonFaction: boolean; wonBattle: boolean;
  trained10Times: boolean; completedQuest: boolean;
}

export interface Battle {
  challenger: string; defender: string;
  stake: bigint; status: number;
  winner: string; createdAt: number; resolvedAt: number;
}

const MOODS:    Mood[]    = ["SLEEPING","HAPPY","ENERGIZED","SCARED","EXCITED","EVOLVING"];
const FACTIONS: Faction[] = ["BLUE","RED","GREEN","GOLD"];

const somnia = defineChain({
  id: 50312, name: "Somnia Testnet",
  nativeCurrency: { name: "STT", symbol: "STT", decimals: 18 },
  rpcUrls: { default: { http: ["https://dream-rpc.somnia.network"] } },
});

const CONTRACT = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;

const ABI = parseAbi([
  "function register(string calldata creatureName) external",
  "function feedGod() external payable",
  "function train() external payable",
  "function pokeRival(address target, string calldata tauntMsg) external",
  "function shieldAlly(address ally) external payable",
  "function placeBounty(address target) external payable",
  "function challengeBattle(address defender) external payable",
  "function acceptBattle(uint256 battleId) external payable",
  "function claimQuestReward(uint8 questId) external",
  "function getCreature(address wallet) external view returns ((address owner, string name, uint8 faction, uint256 energy, uint8 mood, uint256 level, uint256 xp, uint256 xpToNextLevel, uint256 eventCount, uint256 lastUpdated, bytes32 dna, bool alive, string lastTrigger, uint256 pokesReceived, uint256 pokesGiven, uint256 timesShielded, uint256 feedCount, uint256 battlesWon, uint256 battlesLost, uint256 trainCount))",
  "function getGod() external view returns ((uint8 mood, uint256 energy, uint256 level, uint256 totalFeedings, uint256 lastUpdated, string lastEvent))",
  "function getFactionStats(uint8 faction) external view returns ((uint256 totalEnergy, uint256 memberCount, uint256 points, uint256 wins))",
  "function getAllCreatures() external view returns (address[])",
  "function getAchievements(address wallet) external view returns ((bool firstRegistered, bool survived10Pokes, bool fed50Times, bool reached10Level, bool witnessedWhale, bool placedBounty, bool wonFaction, bool wonBattle, bool trained10Times, bool completedQuest))",
  "function getRecentTaunts(uint256 count) external view returns ((address from, address to, string message, uint256 timestamp)[])",
  "function getTauntCount() external view returns (uint256)",
  "function getBattle(uint256 battleId) external view returns ((address challenger, address defender, uint256 stake, uint8 status, address winner, uint256 createdAt, uint256 resolvedAt))",
  "function getCreatureBattles(address wallet) external view returns (uint256[])",
  "function arenaEventCount() external view returns (uint256)",
  "function registered(address) external view returns (bool)",
]);

function mapCreature(c: any): Creature {
  return {
    owner: c.owner, name: c.name,
    faction: FACTIONS[Number(c.faction)],
    energy: Number(c.energy), mood: MOODS[Number(c.mood)],
    level: Number(c.level), xp: Number(c.xp),
    xpToNextLevel: Number(c.xpToNextLevel),
    eventCount: Number(c.eventCount),
    lastUpdated: Number(c.lastUpdated) * 1000,
    dna: c.dna, alive: c.alive, lastTrigger: c.lastTrigger || "",
    pokesReceived: Number(c.pokesReceived), pokesGiven: Number(c.pokesGiven),
    timesShielded: Number(c.timesShielded), feedCount: Number(c.feedCount),
    battlesWon: Number(c.battlesWon), battlesLost: Number(c.battlesLost),
    trainCount: Number(c.trainCount),
  };
}

export function useNexus() {
  const [account,          setAccount]          = useState<string | null>(null);
  const [creature,         setCreature]         = useState<Creature | null>(null);
  const [god,              setGod]              = useState<GodCreature | null>(null);
  const [factionStats,     setFactionStats]     = useState<FactionStats[]>([]);
  const [allCreatures,     setAllCreatures]     = useState<Creature[]>([]);
  const [arenaEvents,      setArenaEvents]      = useState<ArenaEvent[]>([]);
  const [taunts,           setTaunts]           = useState<Taunt[]>([]);
  const [achievements,     setAchievements]     = useState<Achievement | null>(null);
  const [myBattles,        setMyBattles]        = useState<Battle[]>([]);
  const [isRegistered,     setIsRegistered]     = useState(false);
  const [loading,          setLoading]          = useState(false);
  const [totalEvents,      setTotalEvents]      = useState(0);
  const [shockwaveTrigger, setShockwaveTrigger] = useState(0);
  const [shockwaveType,    setShockwaveType]    = useState<"whale"|"burst"|"deploy"|"quiet"|"normal">("normal");

  const publicClient = createPublicClient({ chain: somnia, transport: http() });
  const getWC = () => window.ethereum ? createWalletClient({ chain: somnia, transport: custom(window.ethereum) }) : null;

  const connectWallet = async () => {
    const wc = getWC();
    if (!wc) return alert("Please install MetaMask!");
    const [addr] = await wc.requestAddresses();
    setAccount(addr);
    await fetchAll(addr);
  };

  const fetchAll = async (addr: string) => {
    try {
      const [godData, reg, eventCount] = await Promise.all([
        publicClient.readContract({ address: CONTRACT, abi: ABI, functionName: "getGod" }),
        publicClient.readContract({ address: CONTRACT, abi: ABI, functionName: "registered", args: [addr as `0x${string}`] }),
        publicClient.readContract({ address: CONTRACT, abi: ABI, functionName: "arenaEventCount" }),
      ]);

      const g = godData as any;
      setGod({ mood: MOODS[Number(g.mood)], energy: Number(g.energy), level: Number(g.level), totalFeedings: Number(g.totalFeedings), lastUpdated: Number(g.lastUpdated)*1000, lastEvent: g.lastEvent });
      setTotalEvents(Number(eventCount));
      setIsRegistered(reg as boolean);

      if (reg) {
        const [c, ach, battleIds] = await Promise.all([
          publicClient.readContract({ address: CONTRACT, abi: ABI, functionName: "getCreature", args: [addr as `0x${string}`] }),
          publicClient.readContract({ address: CONTRACT, abi: ABI, functionName: "getAchievements", args: [addr as `0x${string}`] }),
          publicClient.readContract({ address: CONTRACT, abi: ABI, functionName: "getCreatureBattles", args: [addr as `0x${string}`] }),
        ]);
        setCreature(mapCreature(c));
        setAchievements(ach as Achievement);

        if ((battleIds as bigint[]).length > 0) {
          const battleData = await Promise.all(
            (battleIds as bigint[]).slice(-5).map(id =>
              publicClient.readContract({ address: CONTRACT, abi: ABI, functionName: "getBattle", args: [id] })
            )
          );
          setMyBattles(battleData.map((b: any) => ({
            challenger: b.challenger, defender: b.defender,
            stake: b.stake, status: Number(b.status),
            winner: b.winner, createdAt: Number(b.createdAt)*1000,
            resolvedAt: Number(b.resolvedAt)*1000,
          })));
        }
      }

      const stats = await Promise.all([0,1,2,3].map(i =>
        publicClient.readContract({ address: CONTRACT, abi: ABI, functionName: "getFactionStats", args: [i] })
      ));
      setFactionStats(stats as FactionStats[]);

      const addrs = await publicClient.readContract({ address: CONTRACT, abi: ABI, functionName: "getAllCreatures" }) as string[];
      if (addrs.length > 0) {
        const cd = await Promise.all(addrs.slice(0,20).map(a =>
          publicClient.readContract({ address: CONTRACT, abi: ABI, functionName: "getCreature", args: [a as `0x${string}`] })
        ));
        setAllCreatures(cd.map(mapCreature));
      }

      const tauntCount = await publicClient.readContract({ address: CONTRACT, abi: ABI, functionName: "getTauntCount" });
      if (Number(tauntCount) > 0) {
        const rt = await publicClient.readContract({ address: CONTRACT, abi: ABI, functionName: "getRecentTaunts", args: [BigInt(10)] }) as any[];
        setTaunts(rt.map(t => ({ from: t.from, to: t.to, message: t.message, timestamp: Number(t.timestamp)*1000 })).reverse());
      }
    } catch(err) { console.error("Fetch error:", err); }
  };

  const tx = async (fn: () => Promise<`0x${string}`>, onSuccess?: () => void) => {
    setLoading(true);
    try {
      const hash = await fn();
      await publicClient.waitForTransactionReceipt({ hash });
      if (account) await fetchAll(account);
      onSuccess?.();
    } catch(err) { console.error(err); }
    finally { setLoading(false); }
  };

  const registerCreature = (name: string) => tx(async () => {
    const wc = getWC()!;
    return wc.writeContract({ address: CONTRACT, abi: ABI, functionName: "register", args: [name], account: account as `0x${string}` });
  });

  const feedGod = () => tx(async () => {
    const wc = getWC()!;
    return wc.writeContract({ address: CONTRACT, abi: ABI, functionName: "feedGod", value: BigInt("1000000000000000"), account: account as `0x${string}` });
  }, () => setArenaEvents(p => [{ type: "The Prime was fed! ✨", time: new Date().toLocaleTimeString(), mood: "HAPPY" }, ...p.slice(0,19)]));

  const train = () => tx(async () => {
    const wc = getWC()!;
    return wc.writeContract({ address: CONTRACT, abi: ABI, functionName: "train", value: BigInt("2000000000000000"), account: account as `0x${string}` });
  }, () => setArenaEvents(p => [{ type: "Creature trained! ⚡ +XP", time: new Date().toLocaleTimeString(), mood: "ENERGIZED" }, ...p.slice(0,19)]));

  const pokeRival = (target: string, tauntMsg: string = "") => tx(async () => {
    const wc = getWC()!;
    return wc.writeContract({ address: CONTRACT, abi: ABI, functionName: "pokeRival", args: [target as `0x${string}`, tauntMsg], account: account as `0x${string}` });
  }, () => { setShockwaveType("normal"); setShockwaveTrigger(t => t+1); });

  const shieldAlly = (ally: string) => tx(async () => {
    const wc = getWC()!;
    return wc.writeContract({ address: CONTRACT, abi: ABI, functionName: "shieldAlly", args: [ally as `0x${string}`], value: BigInt("500000000000000"), account: account as `0x${string}` });
  });

  const placeBounty = (target: string) => tx(async () => {
    const wc = getWC()!;
    return wc.writeContract({ address: CONTRACT, abi: ABI, functionName: "placeBounty", args: [target as `0x${string}`], value: BigInt("5000000000000000"), account: account as `0x${string}` });
  }, () => setArenaEvents(p => [{ type: "Bounty placed! 🎯", time: new Date().toLocaleTimeString(), mood: "EXCITED" }, ...p.slice(0,19)]));

  const challengeBattle = (defender: string) => tx(async () => {
    const wc = getWC()!;
    return wc.writeContract({ address: CONTRACT, abi: ABI, functionName: "challengeBattle", args: [defender as `0x${string}`], value: BigInt("5000000000000000"), account: account as `0x${string}` });
  }, () => { setShockwaveType("burst"); setShockwaveTrigger(t => t+1); setArenaEvents(p => [{ type: "Battle challenged! ⚔️", time: new Date().toLocaleTimeString(), mood: "EXCITED" }, ...p.slice(0,19)]); });

  const acceptBattle = (battleId: number, stake: bigint) => tx(async () => {
    const wc = getWC()!;
    return wc.writeContract({ address: CONTRACT, abi: ABI, functionName: "acceptBattle", args: [BigInt(battleId)], value: stake, account: account as `0x${string}` });
  }, () => { setShockwaveType("whale"); setShockwaveTrigger(t => t+1); });

  const claimQuest = (questId: number) => tx(async () => {
    const wc = getWC()!;
    return wc.writeContract({ address: CONTRACT, abi: ABI, functionName: "claimQuestReward", args: [questId], account: account as `0x${string}` });
  }, () => setArenaEvents(p => [{ type: "Quest completed! 🎯 +XP", time: new Date().toLocaleTimeString(), mood: "EXCITED" }, ...p.slice(0,19)]));

  useEffect(() => {
    if (!account) return;
    const interval = setInterval(() => fetchAll(account), 4000);
    return () => clearInterval(interval);
  }, [account]);

  return {
    account, creature, god, factionStats, allCreatures,
    arenaEvents, taunts, achievements, myBattles, isRegistered, loading,
    totalEvents, shockwaveTrigger, shockwaveType,
    connectWallet, registerCreature, feedGod, train,
    pokeRival, shieldAlly, placeBounty,
    challengeBattle, acceptBattle, claimQuest,
    FACTIONS, MOODS,
  };
}
