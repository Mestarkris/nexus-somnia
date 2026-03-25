import { createWalletClient, createPublicClient, http, defineChain } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import * as dotenv from "dotenv";
import { readFileSync } from "fs";
import { join } from "path";

dotenv.config();

const somnia = defineChain({
  id: 50312,
  name: "Somnia Testnet",
  nativeCurrency: { name: "STT", symbol: "STT", decimals: 18 },
  rpcUrls: { default: { http: ["https://dream-rpc.somnia.network"] } },
});

const CONTRACT = process.env.CONTRACT_ADDRESS as `0x${string}`;

const artifact = JSON.parse(
  readFileSync(join("artifacts", "contracts", "Nexus.sol", "Nexus.json"), "utf8")
);

const account = privateKeyToAccount(process.env.PRIVATE_KEY as `0x${string}`);

const wallet = createWalletClient({ account, chain: somnia, transport: http() });
const client = createPublicClient({ chain: somnia, transport: http() });

async function getNetworkStats() {
  const block = await client.getBlock({ blockTag: "latest" });
  return { txCount: block.transactions.length, timestamp: Number(block.timestamp) };
}

async function triggerEvent(eventType: string) {
  console.log(`🎯 Triggering: ${eventType}`);
  const hash = await wallet.writeContract({
    address: CONTRACT,
    abi: artifact.abi,
    functionName: "triggerArenaEvent",
    args: [eventType],
  });
  console.log(`✅ Tx: ${hash}`);
  return hash;
}

async function watchAndTrigger() {
  console.log("👀 Watching Somnia network...");
  console.log(`📋 Contract: ${CONTRACT}`);

  let lastBlockNumber = 0n;
  let quietBlocks = 0;
  let totalTxLastMinute = 0;

  setInterval(async () => {
    try {
      const block = await client.getBlock({ blockTag: "latest" });
      const blockNum = block.number;

      if (blockNum <= lastBlockNumber) return;
      lastBlockNumber = blockNum;

      const txCount = block.transactions.length;
      totalTxLastMinute += txCount;

      console.log(`📦 Block ${blockNum} — ${txCount} txs`);

      // Whale detection: single block with many large txs
      if (txCount === 0) {
        quietBlocks++;
        if (quietBlocks >= 5) {
          await triggerEvent("quiet");
          quietBlocks = 0;
        }
      } else {
        quietBlocks = 0;
      }

      // Tx burst
      if (txCount >= 10) {
        await triggerEvent("burst");
      }

      // Check for whale (high value transfers)
      for (const txHash of block.transactions.slice(0, 5)) {
        const tx = await client.getTransaction({ hash: txHash as `0x${string}` });
        if (tx.value > BigInt("10000000000000000000")) { // > 10 STT
          console.log(`🐋 WHALE detected! Value: ${tx.value}`);
          await triggerEvent("whale");
          break;
        }
      }

    } catch (err) {
      console.error("Watch error:", err);
    }
  }, 3000);

  // Reset tx count every minute and trigger deploy event occasionally
  setInterval(async () => {
    console.log(`📊 Txs last minute: ${totalTxLastMinute}`);
    totalTxLastMinute = 0;
    // Random deploy event
    if (Math.random() > 0.7) {
      await triggerEvent("deploy");
    }
  }, 60000);
}

watchAndTrigger();
