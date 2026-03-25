import { motion } from "framer-motion";

const moodAnimations: Record<string, any> = {
  SLEEPING:  { animate: { scale: [1, 1.02, 1], opacity: [0.7, 0.9, 0.7] }, transition: { duration: 3, repeat: Infinity, ease: "easeInOut" as const } },
  HAPPY:     { animate: { y: [0, -10, 0] }, transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" as const } },
  ENERGIZED: { animate: { scale: [1, 1.1, 1], rotate: [0, 3, -3, 0] }, transition: { duration: 0.8, repeat: Infinity, ease: "easeInOut" as const } },
  SCARED:    { animate: { x: [-5, 5, -5, 5, 0] }, transition: { duration: 0.3, repeat: Infinity, ease: "easeInOut" as const } },
  EXCITED:   { animate: { scale: [1, 1.12, 1], rotate: [0, 5, -5, 0] }, transition: { duration: 0.6, repeat: Infinity, ease: "easeInOut" as const } },
  EVOLVING:  { animate: { scale: [1, 1.2, 1], rotate: [0, 360] }, transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const } },
};

export default function RedCreature({ mood = "SLEEPING", size = 120 }: { mood?: string; size?: number }) {
  const anim = moodAnimations[mood] || moodAnimations.SLEEPING;
  return (
    <motion.svg width={size} height={size * 1.1} viewBox="0 0 100 110" animate={anim.animate} transition={anim.transition}>
      <ellipse cx="50" cy="65" rx="26" ry="30" fill="#5f1e1e" stroke="#ef4444" strokeWidth="1.5"/>
      <ellipse cx="40" cy="52" rx="9" ry="13" fill="#f87171" opacity="0.25"/>
      <ellipse cx="50" cy="65" rx="15" ry="17" fill="#ef4444" opacity="0.5"/>
      <path d="M 34 42 Q 25 20 30 15 Q 32 25 38 38 Z" fill="#dc2626"/>
      <path d="M 66 42 Q 75 20 70 15 Q 68 25 62 38 Z" fill="#dc2626"/>
      <path d="M 31 38 Q 26 24 29 18" stroke="#f87171" strokeWidth="1" fill="none" opacity="0.5"/>
      <path d="M 69 38 Q 74 24 71 18" stroke="#f87171" strokeWidth="1" fill="none" opacity="0.5"/>
      <ellipse cx="41" cy="59" rx="5.5" ry="5" fill="#1a0000"/>
      <ellipse cx="59" cy="59" rx="5.5" ry="5" fill="#1a0000"/>
      <ellipse cx="42" cy="58" rx="2.5" ry="2.5" fill="#ef4444"/>
      <ellipse cx="60" cy="58" rx="2.5" ry="2.5" fill="#ef4444"/>
      <circle cx="43" cy="57" r="1" fill="#fca5a5"/>
      <circle cx="61" cy="57" r="1" fill="#fca5a5"/>
      <path d="M 36 52 L 47 55" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
      <path d="M 64 52 L 53 55" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
      <path d="M 41 72 Q 50 80 59 72" stroke="#f87171" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <line x1="46" y1="73" x2="46" y2="78" stroke="#fca5a5" strokeWidth="1.5"/>
      <line x1="54" y1="73" x2="54" y2="78" stroke="#fca5a5" strokeWidth="1.5"/>
      <path d="M 50 95 Q 70 100 72 88 Q 74 78 65 80" stroke="#ef4444" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <polygon points="65,80 71,76 69,84" fill="#ef4444"/>
      <ellipse cx="50" cy="97" rx="20" ry="4" fill="#ef4444" opacity="0.15"/>
    </motion.svg>
  );
}
