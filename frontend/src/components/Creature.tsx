import { motion } from "framer-motion";

export type Mood = "SLEEPING" | "HAPPY" | "ENERGIZED" | "SCARED" | "EXCITED";

interface CreatureProps {
  mood: Mood;
  energy: number;
}

const moodConfig = {
  SLEEPING: {
    color: "#6366f1",
    glow: "#6366f155",
    emoji: "💤",
    label: "Sleeping",
    animate: { scale: [1, 1.03, 1], opacity: [0.6, 0.8, 0.6] },
    transition: { duration: 3, repeat: Infinity, ease: "easeInOut" as const },
  },
  HAPPY: {
    color: "#22c55e",
    glow: "#22c55e55",
    emoji: "😊",
    label: "Happy",
    animate: { y: [0, -10, 0], scale: [1, 1.05, 1] },
    transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" as const },
  },
  ENERGIZED: {
    color: "#eab308",
    glow: "#eab30855",
    emoji: "⚡",
    label: "Energized",
    animate: { scale: [1, 1.1, 0.95, 1.1, 1], rotate: [0, 2, -2, 2, 0] },
    transition: { duration: 0.8, repeat: Infinity, ease: "easeInOut" as const },
  },
  SCARED: {
    color: "#ef4444",
    glow: "#ef444455",
    emoji: "😱",
    label: "Scared",
    animate: { x: [-5, 5, -5, 5, 0], scale: [1, 0.95, 1] },
    transition: { duration: 0.4, repeat: Infinity, ease: "easeInOut" as const },
  },
  EXCITED: {
    color: "#a855f7",
    glow: "#a855f755",
    emoji: "🎉",
    label: "Excited",
    animate: { scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] },
    transition: { duration: 0.6, repeat: Infinity, ease: "easeInOut" as const },
  },
};

export default function Creature({ mood, energy }: CreatureProps) {
  const config = moodConfig[mood];
  const size = 120 + energy * 0.8;

  return (
    <div className="creature-wrapper">
      <motion.div
        animate={config.animate}
        transition={config.transition}
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: `radial-gradient(circle at 35% 35%, ${config.color}cc, ${config.color})`,
          boxShadow: `0 0 40px 15px ${config.glow}, 0 0 80px 30px ${config.glow}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: size * 0.35,
          cursor: "default",
          userSelect: "none",
        }}
      >
        {config.emoji}
      </motion.div>
      <p style={{ color: config.color, marginTop: 16, fontWeight: 600, fontSize: 18 }}>
        {config.label}
      </p>
    </div>
  );
}
