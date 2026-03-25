import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface StatsBarProps {
  creatureCount: number;
  prizePool?: string;
  lastEvent?: string;
  totalEvents?: number;
}

export default function StatsBar({ creatureCount, lastEvent = "genesis", totalEvents = 0 }: StatsBarProps) {
  const [time, setTime] = useState(new Date());
  const [isNight, setIsNight] = useState(false);
  

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setTime(now);
      setIsNight(now.getUTCHours() >= 18 || now.getUTCHours() < 6);
      
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const stats = [
    { icon: "👥", label: "Creatures", value: creatureCount.toString() },
    { icon: "⚡", label: "Events", value: totalEvents.toString() },
    { icon: "🌊", label: "Last Event", value: lastEvent.replace(/_/g, " ") },
    { icon: isNight ? "🌙" : "☀️", label: isNight ? "Night Mode" : "Day Mode", value: time.toUTCString().slice(17, 25) + " UTC" },
  ];

  return (
    <motion.div
      className="stats-bar"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="stats-bar-inner">
        {stats.map((s, i) => (
          <div key={i} className="stats-bar-item">
            <span className="stats-bar-icon">{s.icon}</span>
            <span className="stats-bar-label">{s.label}:</span>
            <AnimatePresence mode="wait">
              <motion.span
                key={s.value}
                className="stats-bar-value"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.2 }}
              >
                {s.value}
              </motion.span>
            </AnimatePresence>
          </div>
        ))}
        <div className="stats-bar-live">
          <motion.div
            className="live-dot"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          LIVE
        </div>
      </div>
    </motion.div>
  );
}
