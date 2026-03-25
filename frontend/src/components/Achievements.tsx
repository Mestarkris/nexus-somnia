import { motion } from "framer-motion";
import type { Achievement } from "../hooks/useNexus";

interface Props {
  achievements: Achievement | null;
}

const BADGES = [
  { key: "firstRegistered",  icon: "🥇", label: "First Born",      desc: "First ever creature registered" },
  { key: "survived10Pokes",  icon: "💀", label: "Iron Skin",       desc: "Survived 10 pokes" },
  { key: "fed50Times",       icon: "🍖", label: "Devoted",         desc: "Fed The Prime 50 times" },
  { key: "reached10Level",   icon: "⭐", label: "Ascended",        desc: "Reached Level 10" },
  { key: "witnessedWhale",   icon: "🐋", label: "Whale Witness",   desc: "Survived a whale event" },
  { key: "placedBounty",     icon: "🎯", label: "Bounty Hunter",   desc: "Placed a bounty on a rival" },
  { key: "wonFaction",       icon: "🏆", label: "Champion",        desc: "Won a faction battle" },
];

export default function Achievements({ achievements }: Props) {
  if (!achievements) return null;

  const unlocked = BADGES.filter(b => achievements[b.key as keyof Achievement]);
  const locked   = BADGES.filter(b => !achievements[b.key as keyof Achievement]);

  return (
    <div className="achievements">
      <h4 className="achievements-title">🏅 Achievements ({unlocked.length}/{BADGES.length})</h4>
      <div className="badges-grid">
        {unlocked.map((badge, i) => (
          <motion.div
            key={badge.key}
            className="badge unlocked"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            title={badge.desc}
          >
            <span className="badge-icon">{badge.icon}</span>
            <span className="badge-label">{badge.label}</span>
          </motion.div>
        ))}
        {locked.map(badge => (
          <div key={badge.key} className="badge locked" title={badge.desc}>
            <span className="badge-icon">🔒</span>
            <span className="badge-label">{badge.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
