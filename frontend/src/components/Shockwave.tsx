import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

interface ShockwaveProps {
  trigger: number;
  type: "whale" | "burst" | "deploy" | "quiet" | "normal";
}

const shockwaveConfig = {
  whale:  { color: "#ef4444", label: "🌊 WHALE DETECTED", size: 600 },
  burst:  { color: "#eab308", label: "⚡ TX BURST",        size: 400 },
  deploy: { color: "#06b6d4", label: "🚀 NEW CONTRACT",    size: 500 },
  quiet:  { color: "#6366f1", label: "💤 SILENCE FALLS",   size: 300 },
  normal: { color: "#22c55e", label: "✅ ARENA EVENT",      size: 350 },
};

export default function Shockwave({ trigger, type }: ShockwaveProps) {
  const [waves, setWaves] = useState<{ id: number; type: string }[]>([]);

  useEffect(() => {
    if (trigger === 0) return;
    const id = Date.now();
    setWaves(prev => [...prev, { id, type }]);
    setTimeout(() => setWaves(prev => prev.filter(w => w.id !== id)), 2000);
  }, [trigger]);

  return (
    <div className="shockwave-container">
      <AnimatePresence>
        {waves.map(wave => {
          const config = shockwaveConfig[wave.type as keyof typeof shockwaveConfig] || shockwaveConfig.normal;
          return (
            <div key={wave.id} className="shockwave-wrapper">
              {/* Ripple rings */}
              {[0, 1, 2].map(i => (
                <motion.div
                  key={i}
                  className="shockwave-ring"
                  initial={{ width: 0, height: 0, opacity: 0.8, x: "-50%", y: "-50%" }}
                  animate={{ width: config.size + i * 100, height: config.size + i * 100, opacity: 0 }}
                  transition={{ duration: 1.5, delay: i * 0.15, ease: "easeOut" as const }}
                  style={{ borderColor: config.color }}
                />
              ))}
              {/* Event label */}
              <motion.div
                className="shockwave-label"
                initial={{ opacity: 0, scale: 0.5, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: -20 }}
                transition={{ duration: 0.3 }}
                style={{ color: config.color, borderColor: config.color + "44", background: config.color + "11" }}
              >
                {config.label}
              </motion.div>
            </div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
