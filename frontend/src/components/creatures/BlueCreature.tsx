import { motion } from "framer-motion";

const moodAnimations: Record<string, any> = {
  SLEEPING:  { animate: { scale: [1, 1.02, 1], opacity: [0.7, 0.9, 0.7] }, transition: { duration: 3, repeat: Infinity, ease: "easeInOut" as const } },
  HAPPY:     { animate: { y: [0, -10, 0] }, transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" as const } },
  ENERGIZED: { animate: { scale: [1, 1.1, 1], rotate: [0, 3, -3, 0] }, transition: { duration: 0.8, repeat: Infinity, ease: "easeInOut" as const } },
  SCARED:    { animate: { x: [-5, 5, -5, 5, 0] }, transition: { duration: 0.3, repeat: Infinity, ease: "easeInOut" as const } },
  EXCITED:   { animate: { scale: [1, 1.12, 1], rotate: [0, 5, -5, 0] }, transition: { duration: 0.6, repeat: Infinity, ease: "easeInOut" as const } },
  EVOLVING:  { animate: { scale: [1, 1.2, 1], rotate: [0, 360] }, transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const } },
};

export default function BlueCreature({ mood = "SLEEPING", size = 120 }: { mood?: string; size?: number }) {
  const anim = moodAnimations[mood] || moodAnimations.SLEEPING;
  return (
    <motion.svg width={size} height={size * 1.1} viewBox="0 0 100 110" animate={anim.animate} transition={anim.transition}>
      <ellipse cx="50" cy="65" rx="28" ry="32" fill="#1e3a6e" stroke="#3b82f6" strokeWidth="1.5"/>
      <ellipse cx="40" cy="52" rx="10" ry="14" fill="#60a5fa" opacity="0.3"/>
      <ellipse cx="50" cy="65" rx="16" ry="18" fill="#3b82f6" opacity="0.4"/>
      <ellipse cx="44" cy="58" rx="6" ry="8" fill="#93c5fd" opacity="0.5"/>
      <ellipse cx="42" cy="60" rx="5" ry="6" fill="#0f172a"/>
      <ellipse cx="58" cy="60" rx="5" ry="6" fill="#0f172a"/>
      <ellipse cx="43" cy="58" rx="2.5" ry="3" fill="#60a5fa"/>
      <ellipse cx="59" cy="58" rx="2.5" ry="3" fill="#60a5fa"/>
      <circle cx="44" cy="57" r="1" fill="white"/>
      <circle cx="60" cy="57" r="1" fill="white"/>
      <polygon points="35,38 30,20 38,35" fill="#3b82f6" opacity="0.9"/>
      <polygon points="50,33 50,12 55,32" fill="#60a5fa" opacity="0.9"/>
      <polygon points="65,38 70,20 62,35" fill="#3b82f6" opacity="0.9"/>
      <ellipse cx="22" cy="68" rx="8" ry="5" fill="#1e3a6e" stroke="#3b82f6" strokeWidth="1" transform="rotate(-20,22,68)"/>
      <ellipse cx="78" cy="68" rx="8" ry="5" fill="#1e3a6e" stroke="#3b82f6" strokeWidth="1" transform="rotate(20,78,68)"/>
      <path d="M 42 73 Q 50 79 58 73" stroke="#60a5fa" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <ellipse cx="50" cy="98" rx="22" ry="5" fill="#3b82f6" opacity="0.15"/>
    </motion.svg>
  );
}
