import { motion } from "framer-motion";
import type { Creature, Achievement, Battle } from "../hooks/useNexus";

interface Props {
  creature: Creature;
  achievements: Achievement | null;
  myBattles: Battle[];
  onTrain: () => void;
  onClaimQuest: (id: number) => void;
  loading: boolean;
}

const QUESTS = [
  { id: 0, name: "Devoted Feeder",  desc: "Feed The Prime 5 times",  xp: 50,  check: (c: Creature) => c.feedCount >= 5 },
  { id: 1, name: "Poke Master",     desc: "Poke 3 rivals",            xp: 75,  check: (c: Creature) => c.pokesGiven >= 3 },
  { id: 2, name: "Disciplined",     desc: "Train 5 times",            xp: 60,  check: (c: Creature) => c.trainCount >= 5 },
  { id: 3, name: "Iron Skin",       desc: "Survive 5 pokes",          xp: 80,  check: (c: Creature) => c.pokesReceived >= 5 },
  { id: 4, name: "Battle Hardened", desc: "Win a battle",             xp: 100, check: (c: Creature) => c.battlesWon >= 1 },
];

export default function ProgressPanel({ creature, myBattles, onTrain, onClaimQuest, loading }: Props) {
  const xpPercent = Math.floor((creature.xp / creature.xpToNextLevel) * 100);

  return (
    <div className="progress-panel">

      {/* XP BAR */}
      <div className="xp-section">
        <div className="xp-label">
          <span>⭐ Level {creature.level}</span>
          <span>{creature.xp} / {creature.xpToNextLevel} XP</span>
        </div>
        <div className="xp-bar">
          <motion.div
            className="xp-fill"
            animate={{ width: `${xpPercent}%` }}
            transition={{ duration: 0.8, ease: "easeOut" as const }}
          />
        </div>
        <div className="xp-stats">
          <span>🏋️ Trained: {creature.trainCount}x</span>
          <span>⚔️ Won: {creature.battlesWon}</span>
          <span>💀 Lost: {creature.battlesLost}</span>
        </div>
      </div>

      {/* TRAINING */}
      <div className="train-section">
        <div className="train-header">
          <span>🏋️ Training</span>
          <span className="train-cost">0.002 STT · +20 Energy · +30 XP</span>
        </div>
        <button className="train-btn" onClick={onTrain} disabled={loading}>
          {loading ? "Training..." : "Train Now ⚡"}
        </button>
      </div>

      {/* QUESTS */}
      <div className="quests-section">
        <h4 className="quests-title">📋 Quests</h4>
        <div className="quests-list">
          {QUESTS.map(q => {
            const canClaim = q.check(creature);
            return (
              <div key={q.id} className={`quest-item ${canClaim ? "ready" : ""}`}>
                <div className="quest-info">
                  <span className="quest-name">{q.name}</span>
                  <span className="quest-desc">{q.desc}</span>
                </div>
                <div className="quest-right">
                  <span className="quest-xp">+{q.xp} XP</span>
                  {canClaim && (
                    <button
                      className="quest-claim-btn"
                      onClick={() => onClaimQuest(q.id)}
                      disabled={loading}
                    >
                      Claim
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RECENT BATTLES */}
      {myBattles.length > 0 && (
        <div className="battles-section">
          <h4 className="battles-title">⚔️ Recent Battles</h4>
          <div className="battles-list">
            {myBattles.slice(-3).reverse().map((b, i) => {
              const isWin = b.winner.toLowerCase() === b.challenger.toLowerCase();
              const statusLabel = b.status === 2 ? (isWin ? "WON" : "LOST") : b.status === 1 ? "ACTIVE" : b.status === 3 ? "EXPIRED" : "PENDING";
              const statusColor = b.status === 2 ? (isWin ? "#22c55e" : "#ef4444") : "#eab308";
              return (
                <div key={i} className="battle-item">
                  <span className="battle-vs">⚔️ Battle #{myBattles.length - i}</span>
                  <span className="battle-status" style={{ color: statusColor }}>{statusLabel}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
