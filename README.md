# 🌌 NEXUS — Living On-Chain Universe

> A reactive on-chain creature battle universe built on Somnia Network for the Somnia Reactivity Hackathon.

![Somnia](https://img.shields.io/badge/Built%20on-Somnia-a855f7)
![Solidity](https://img.shields.io/badge/Solidity-0.8.20-blue)
![React](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-61dafb)
![Live](https://img.shields.io/badge/Live-http%3A%2F%2F95.179.186.20-green)

## 🎮 Live Demo
**http://95.179.186.20**

Contract: `0x6dF7086408ABc368b81BfDEC7f6EE96c37db7F78` on Somnia Testnet

---

## 🧬 What is NEXUS?

NEXUS is a fully on-chain reactive universe where:

- **Your wallet address = Your creature's DNA** — every player gets a unique SVG creature (Frost Elemental, Inferno Demon, Forest Spirit, or Ancient Construct) generated from their wallet
- **4 Factions battle for dominance** — Blue, Red, Green, Gold compete in real-time
- **THE PRIME** — a cosmic entity at the center of the universe that the community feeds and evolves together
- **Every Somnia blockchain event shapes the universe** — whale transactions scare all creatures, tx bursts energize them, contract deployments trigger evolutions
- **Real economy** — feed, poke, shield, train, battle, place bounties, complete quests, earn STT

---

## ⚡ How Somnia Reactivity Is Used

NEXUS uses Somnia Reactivity as its **core nervous system**:

### On-Chain Event Watching
```typescript
// server/reactivity.ts
client.watchContractEvent({
  address: CONTRACT,
  abi: artifact.abi,
  eventName: "ArenaEvent",
  onLogs: (logs) => {
    // Pushed in real-time to all connected clients
    // No polling. No backend intermediary.
  },
});
```

### Real-Time Arena Events
The watcher script (`scripts/trigger.ts`) monitors the Somnia blockchain and calls `triggerArenaEvent()` based on real network activity:

| Network Event | Arena Effect |
|---|---|
| Quiet period (5+ empty blocks) | All creatures fall asleep |
| TX burst (10+ txs in block) | Energy rain — all creatures energized |
| Whale transfer (>10 STT) | Shockwave — all creatures scared |
| Contract deployment | Meteor shower — creatures evolve |

### Reactivity Flow
```
Somnia Blockchain
      ↓ (real-time events)
nexus-watcher (PM2)
      ↓ (calls triggerArenaEvent)
Nexus.sol contract
      ↓ (emits CreatureUpdated, ArenaEvent)
nexus-reactivity (PM2 — Somnia event watcher)
      ↓ (viem watchContractEvent)
React Frontend
      ↓ (polls every 4s + instant updates)
User sees live creature state changes
```

---

## 🏗️ Architecture
```
nexus/
├── contracts/              # Hardhat + Solidity
│   ├── contracts/
│   │   └── Nexus.sol       # Main contract
│   ├── scripts/
│   │   ├── deploy.ts       # Deploy script
│   │   └── trigger.ts      # Arena event watcher
│   └── hardhat.config.ts
├── frontend/               # React + TypeScript + Vite
│   ├── src/
│   │   ├── hooks/
│   │   │   └── useNexus.ts # Contract interaction hook
│   │   ├── components/
│   │   │   ├── creatures/  # SVG creature components
│   │   │   ├── Achievements.tsx
│   │   │   ├── BattlePanel.tsx
│   │   │   ├── BountyPanel.tsx
│   │   │   ├── ProgressPanel.tsx
│   │   │   ├── TauntsFeed.tsx
│   │   │   ├── StatsBar.tsx
│   │   │   ├── Shockwave.tsx
│   │   │   └── ArenaBackground.tsx
│   │   └── App.tsx
└── server/
    └── reactivity.ts       # Somnia event watcher
```

---

## 🎮 Features

### Creatures
- 4 unique SVG creature types based on faction
- Animated differently per mood (Sleeping, Happy, Energized, Scared, Excited, Evolving)
- Size scales with energy level
- DNA generated from wallet address

### THE PRIME
- Cosmic entity at center of universe
- Community feeds it with STT
- Reacts to all arena events
- Embeds all 4 faction gems

### Combat System
- **Poke Rivals** — drain enemy energy, send on-chain taunts
- **Shield Allies** — protect faction members
- **1v1 Battles** — stake STT, winner takes all
- **Bounties** — place STT bounties on rivals

### Progression
- **Training** — spend STT for +Energy +XP
- **Quests** — 5 on-chain quests for XP rewards
- **Level Up** — XP accumulates from all actions
- **Achievements** — 10 on-chain badges

### Economy
- Feed The Prime: 0.001 STT
- Train: 0.002 STT
- Shield Ally: 0.0005 STT
- Battle Stake: 0.005 STT
- Bounty: 0.005 STT
- Daily faction prize pool distributed to winners

---

## 🚀 Setup & Deployment

### Prerequisites
- Node.js v22+
- MetaMask with Somnia Testnet configured
- STT tokens from faucet: https://testnet.somnia.network

### Somnia Testnet Config
```
Network: Somnia Testnet
RPC: https://dream-rpc.somnia.network
Chain ID: 50312
Symbol: STT
Explorer: https://shannon-explorer.somnia.network
```

### Install & Deploy
```bash
# Clone
git clone https://github.com/YOUR_USERNAME/nexus-somnia
cd nexus-somnia

# Deploy contract
cd contracts
npm install
cp .env.example .env  # Add PRIVATE_KEY and SOMNIA_RPC
npx hardhat compile
npx hardhat run scripts/deploy.ts --network somnia

# Start event watcher
pm2 start scripts/trigger.ts --name nexus-watcher --interpreter ts-node

# Start reactivity server
cd ../server
npm install
pm2 start reactivity.ts --name nexus-reactivity --interpreter ts-node

# Build & serve frontend
cd ../frontend
npm install
cp .env.example .env  # Add VITE_CONTRACT_ADDRESS
npm run build
# Serve dist/ with nginx
```

---

## 🔗 Links

- **Live App**: http://95.179.186.20
- **Contract**: https://shannon-explorer.somnia.network/address/0x6dF7086408ABc368b81BfDEC7f6EE96c37db7F78
- **Somnia Docs**: https://docs.somnia.network
- **Reactivity Docs**: https://docs.somnia.network/developer/reactivity

---

## 🏆 Hackathon Judging Criteria

| Criteria | How NEXUS addresses it |
|---|---|
| **Technical Excellence** | Full Solidity contract with training, battles, bounties, quests, achievements. React frontend with live polling. PM2 services for reactivity. |
| **Real-Time UX** | Arena reacts to every Somnia block. Creatures update in real-time. Shockwave animations on events. Live stats bar. Day/night cycle. |
| **Somnia Integration** | Deployed on Somnia Testnet. Uses viem watchContractEvent for reactivity. Network activity directly drives game state. |
| **Potential Impact** | Full game economy with STT. Expandable to NFTs, tournaments, metaverse. Real viral loop — share your creature, challenge rivals. |

---

Built with ❤️ for the Somnia Reactivity Hackathon
