import { motion, AnimatePresence } from "framer-motion";
import type { Taunt } from "../hooks/useNexus";

interface Props {
  taunts: Taunt[];
  allNames: Record<string, string>;
}

export default function TauntsFeed({ taunts, allNames }: Props) {
  if (taunts.length === 0) {
    return <p className="empty-text">No taunts yet. Poke a rival to start!</p>;
  }

  return (
    <div className="taunts-feed">
      <AnimatePresence>
        {taunts.map((t, i) => (
          <motion.div
            key={i}
            className="taunt-item"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div className="taunt-header">
              <span className="taunt-from">{allNames[t.from] || t.from.slice(0,6) + "..."}</span>
              <span className="taunt-arrow">→</span>
              <span className="taunt-to">{allNames[t.to] || t.to.slice(0,6) + "..."}</span>
              <span className="taunt-time">{new Date(t.timestamp).toLocaleTimeString()}</span>
            </div>
            {t.message && (
              <div className="taunt-message">"{t.message}"</div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
