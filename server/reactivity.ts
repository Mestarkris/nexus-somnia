import { createPublicClient, http, defineChain } from "viem";
import * as dotenv from "dotenv";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = dirname(__filename);

dotenv.config({ path: join(__dirname, "../contracts/.env") });

const somnia = defineChain({
  id: 50312,
  name: "Somnia Testnet",
  nativeCurrency: { name: "STT", symbol: "STT", decimals: 18 },
  rpcUrls: { default: { http: ["https://dream-rpc.somnia.network"] } },
});

const CONTRACT = process.env.CONTRACT_ADDRESS as `0x${string}`;
const artifact  = JSON.parse(
  readFileSync(join(__dirname, "../contracts/artifacts/contracts/Nexus.sol/Nexus.json"), "utf8")
);

const client = createPublicClient({ chain: somnia, transport: http() });

const ICONS: Record<string, string> = {
  CreatureUpdated:     "🎮",
  ArenaEvent:          "🌊",
  LevelUp:             "⭐",
  BattleResolved:      "⚔️",
  AchievementUnlocked: "🏅",
  TauntSent:           "💬",
  GodFed:              "🍖",
};

async function watchEvents() {
  console.log("⚡ Somnia Reactivity — Watching contract events...");
  console.log(`📋 Contract: ${CONTRACT}`);

  const events = Object.keys(ICONS);

  for (const eventName of events) {
    (client.watchContractEvent as any)({
      address: CONTRACT,
      abi: artifact.abi,
      eventName,
      onLogs: (logs: any[]) => {
        logs.forEach((log: any) => {
          const data = log.args ?? log;
          console.log(`${ICONS[eventName]} ${eventName}:`, JSON.stringify(data, null, 2));
        });
      },
    });
    console.log(`✅ Watching: ${eventName}`);
  }

  console.log("\n🚀 All Somnia Reactivity watchers active!\n");
}

watchEvents().catch(console.error);

setInterval(() => {}, 10000);
