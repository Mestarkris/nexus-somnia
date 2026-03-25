import { motion } from "framer-motion";

const moodAnimations: Record<string, any> = {
  SLEEPING:  { animate: { scale: [1, 1.02, 1], opacity: [0.7, 0.9, 0.7] }, transition: { duration: 3, repeat: Infinity, ease: "easeInOut" as const } },
  HAPPY:     { animate: { y: [0, -10, 0] }, transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" as const } },
  ENERGIZED: { animate: { scale: [1, 1.1, 1], rotate: [0, 3, -3, 0] }, transition: { duration: 0.8, repeat: Infinity, ease: "easeInOut" as const } },
  SCARED:    { animate: { x: [-5, 5, -5, 5, 0] }, transition: { duration: 0.3, repeat: Infinity, ease: "easeInOut" as const } },
  EXCITED:   { animate: { scale: [1, 1.12, 1], rotate: [0, 5, -5, 0] }, transition: { duration: 0.6, repeat: Infinity, ease: "easeInOut" as const } },
  EVOLVING:  { animate: { scale: [1, 1.2, 1], rotate: [0, 360] }, transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const } },
};

export default function GreenCreature({ mood = "SLEEPING", size = 120 }: { mood?: string; size?: number }) {
  const anim = moodAnimations[mood] || moodAnimations.SLEEPING;
  return (
    <motion.svg width={size} height={size * 1.1} viewBox="0 0 100 110" animate={anim.animate} transition={anim.transition}>
      <ellipse cx="50" cy="66" rx="27" ry="31" fill="#1a3d20" stroke="#22c55e" strokeWidth="1.5"/>
      <ellipse cx="40" cy="53" rx="9" ry="13" fill="#4ade80" opacity="0.25"/>
      <ellipse cx="50" cy="66" rx="15" ry="18" fill="#22c55e" opacity="0.35"/>
      <path d="M 25 48 Q 15 30 22 25 Q 28 35 32 45 Z" fill="#16a34a"/>
      <path d="M 75 48 Q 85 30 78 25 Q 72 35 68 45 Z" fill="#16a34a"/>
      <path d="M 22 45 Q 19 33 22 27" stroke="#4ade80" strokeWidth="0.8" fill="none" opacity="0.6"/>
      <path d="M 78 45 Q 81 33 78 27" stroke="#4ade80" strokeWidth="0.8" fill="none" opacity="0.6"/>
      <path d="M 28 60 Q 32 50 38 55 Q 44 60 40 70" stroke="#16a34a" strokeWidth="1.5" fill="none"/>
      <path d="M 72 60 Q 68 50 62 55 Q 56 60 60 70" stroke="#16a34a" strokeWidth="1.5" fill="none"/>
      <ellipse cx="41" cy="61" rx="5.5" ry="6" fill="#052e16"/>
      <ellipse cx="59" cy="61" rx="5.5" ry="6" fill="#052e16"/>
      <ellipse cx="42" cy="60" rx="2.5" ry="3" fill="#22c55e"/>
      <ellipse cx="60" cy="60" rx="2.5" ry="3" fill="#22c55e"/>
      <circle cx="43" cy="59" r="1" fill="white"/>
      <circle cx="61" cy="59" r="1" fill="white"/>
      <path d="M 41 72 Q 50 80 59 72" stroke="#4ade80" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <circle cx="43" cy="40" r="4" fill="#16a34a" stroke="#4ade80" strokeWidth="1"/>
      <circle cx="57" cy="38" r="3" fill="#16a34a" stroke="#4ade80" strokeWidth="1"/>
      <circle cx="50" cy="36" r="4" fill="#15803d" stroke="#4ade80" strokeWidth="1"/>
      <ellipse cx="50" cy="98" rx="20" ry="4" fill="#22c55e" opacity="0.15"/>
    </motion.svg>
  );
}
