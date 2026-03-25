import { useState } from "react";
import type { Creature, Faction, Battle } from "../hooks/useNexus";

interface Props {
  rivals: Creature[];
  myBattles: Battle[];
  account: string;
  onChallenge: (defender: string) => void;
  onAccept: (battleId: number, stake: bigint) => void;
  loading: boolean;
}

const FACTION_COLOR: Record<Faction, string> = {
  BLUE: "#3b82f6", RED: "#ef4444", GREEN: "#22c55e", GOLD: "#eab308",
};

export default function BattlePanel({ rivals, myBattles, account, onChallenge, onAccept, loading }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  const pendingBattles = myBattles.filter(b =>
    b.status === 0 && b.defender.toLowerCase() === account.toLowerCase()
  );

  return (
    <div className="battle-panel">
      <h4 className="battle-panel-title">⚔️ Battle Arena <span className="battle-cost">0.005 STT stake</span></h4>
      <p className="battle-desc">Challenge a rival to a 1v1. Higher level + energy = better odds. Winner takes all!</p>

      {/* PENDING CHALLENGES */}
      {pendingBattles.length > 0 && (
        <div className="pending-battles">
          <p className="pending-title">🔔 Incoming Challenges!</p>
          {pendingBattles.map((b, i) => (
            <div key={i} className="pending-battle-item">
              <span>{b.challenger.slice(0,6)}...{b.challenger.slice(-4)} challenged you!</span>
              <button
                className="accept-btn"
                onClick={() => onAccept(myBattles.indexOf(b), b.stake)}
                disabled={loading}
              >
                Accept ⚔️
              </button>
            </div>
          ))}
        </div>
      )}

      {/* CHALLENGE RIVALS */}
      <div className="rival-list">
        {rivals.length === 0 ? (
          <p className="empty-text">No rivals to battle</p>
        ) : (
          rivals.map(r => (
            <div
              key={r.owner}
              className={`rival-item ${selected === r.owner ? "selected" : ""}`}
              onClick={() => setSelected(r.owner === selected ? null : r.owner)}
              style={{ borderColor: FACTION_COLOR[r.faction] + "44" }}
            >
              <div className="rival-info">
                <span className="rival-name">{r.name}</span>
                <span className="rival-stats" style={{ color: FACTION_COLOR[r.faction] }}>
                  Lvl {r.level} · {r.energy}⚡ · {r.battlesWon}W/{r.battlesLost}L
                </span>
              </div>
              <div className="rival-power">
                <span style={{ color: FACTION_COLOR[r.faction] }}>
                  PWR {r.level * 10 + r.energy + r.battlesWon * 5}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {selected && (
        <button
          className="challenge-btn"
          onClick={() => { onChallenge(selected); setSelected(null); }}
          disabled={loading}
        >
          {loading ? "Challenging..." : "Challenge to Battle ⚔️"}
        </button>
      )}
    </div>
  );
}
