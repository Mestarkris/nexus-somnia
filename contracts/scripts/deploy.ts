import { createWalletClient, http, defineChain } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import * as dotenv from "dotenv";
import { readFileSync } from "fs";
import { join } from "path";

dotenv.config();

const somnia = defineChain({
  id: 50312,
  name: "Somnia Testnet",
  nativeCurrency: { name: "STT", symbol: "STT", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://dream-rpc.somnia.network"] },
  },
});

async function main() {
  const account = privateKeyToAccount(process.env.PRIVATE_KEY as `0x${string}`);
  const client = createWalletClient({
    account,
    chain: somnia,
    transport: http(),
  });

  const artifact = JSON.parse(
    readFileSync(
      join("artifacts", "contracts", "Nexus.sol", "Nexus.json"),
      "utf8"
    )
  );

  console.log("Deploying Nexus...");
  console.log("Deployer:", account.address);

  const hash = await client.deployContract({
    abi: artifact.abi,
    bytecode: artifact.bytecode,
    args: [],
  });

  console.log(`✅ Deploy tx: ${hash}`);
  console.log(`🔍 https://shannon-explorer.somnia.network/tx/${hash}`);
}

main().catch(console.error);
