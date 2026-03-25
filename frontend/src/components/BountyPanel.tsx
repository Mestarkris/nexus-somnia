import { useState } from "react";
import type { Creature, Faction } from "../hooks/useNexus";

interface Props {
  rivals: Creature[];
  onPlaceBounty: (target: string) => void;
  loading: boolean;

}

const FACTION_COLOR: Record<Faction, string> = {
  BLUE: "#3b82f6", RED: "#ef4444", GREEN: "#22c55e", GOLD: "#eab308",
};

export default function BountyPanel({ rivals, onPlaceBounty, loading }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="bounty-panel">
      <h4 className="bounty-title">🎯 Bounties <span className="bounty-cost">0.005 STT</span></h4>
      <p className="bounty-desc">Place a bounty on a rival. First person to poke them claims it!</p>
      <div className="bounty-list">
        {rivals.length === 0 ? (
          <p className="empty-text">No rivals available</p>
        ) : (
          rivals.map(r => (
            <div
              key={r.owner}
              className={`bounty-target ${selected === r.owner ? "selected" : ""}`}
              onClick={() => setSelected(r.owner === selected ? null : r.owner)}
              style={{ borderColor: FACTION_COLOR[r.faction] + "44" }}
            >
              <span className="bounty-name">{r.name}</span>
              <span className="bounty-faction" style={{ color: FACTION_COLOR[r.faction] }}>
                Lvl {r.level}
              </span>
            </div>
          ))
        )}
      </div>
      {selected && (
        <button
          className="bounty-btn"
          onClick={() => { onPlaceBounty(selected); setSelected(null); }}
          disabled={loading}
        >
          {loading ? "Placing..." : "Place Bounty 🎯"}
        </button>
      )}
    </div>
  );
}
