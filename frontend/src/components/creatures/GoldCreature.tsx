import { motion } from "framer-motion";

const moodAnimations: Record<string, any> = {
  SLEEPING:  { animate: { scale: [1, 1.02, 1], opacity: [0.7, 0.9, 0.7] }, transition: { duration: 3, repeat: Infinity, ease: "easeInOut" as const } },
  HAPPY:     { animate: { y: [0, -10, 0] }, transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" as const } },
  ENERGIZED: { animate: { scale: [1, 1.1, 1], rotate: [0, 3, -3, 0] }, transition: { duration: 0.8, repeat: Infinity, ease: "easeInOut" as const } },
  SCARED:    { animate: { x: [-5, 5, -5, 5, 0] }, transition: { duration: 0.3, repeat: Infinity, ease: "easeInOut" as const } },
  EXCITED:   { animate: { scale: [1, 1.12, 1], rotate: [0, 5, -5, 0] }, transition: { duration: 0.6, repeat: Infinity, ease: "easeInOut" as const } },
  EVOLVING:  { animate: { scale: [1, 1.2, 1], rotate: [0, 360] }, transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const } },
};

export default function GoldCreature({ mood = "SLEEPING", size = 120 }: { mood?: string; size?: number }) {
  const anim = moodAnimations[mood] || moodAnimations.SLEEPING;
  return (
    <motion.svg width={size} height={size * 1.1} viewBox="0 0 100 110" animate={anim.animate} transition={anim.transition}>
      <rect x="24" y="42" width="52" height="50" rx="10" fill="#3d2a00" stroke="#eab308" strokeWidth="1.5"/>
      <rect x="30" y="48" width="40" height="36" rx="7" fill="#4a3500" stroke="#ca8a04" strokeWidth="1"/>
      <rect x="32" y="50" width="15" height="22" rx="5" fill="#fbbf24" opacity="0.15"/>
      <rect x="33" y="58" width="34" height="10" rx="5" fill="#1a1000" stroke="#eab308" strokeWidth="1"/>
      <circle cx="42" cy="63" r="3" fill="#eab308"/>
      <circle cx="58" cy="63" r="3" fill="#eab308"/>
      <circle cx="42" cy="63" r="1.5" fill="#fef08a"/>
      <circle cx="58" cy="63" r="1.5" fill="#fef08a"/>
      <rect x="46" y="28" width="8" height="16" rx="3" fill="#ca8a04" stroke="#eab308" strokeWidth="1"/>
      <circle cx="50" cy="26" r="5" fill="#1a1000" stroke="#eab308" strokeWidth="1.5"/>
      <circle cx="50" cy="26" r="2.5" fill="#eab308"/>
      <rect x="14" y="52" width="12" height="20" rx="4" fill="#3d2a00" stroke="#eab308" strokeWidth="1"/>
      <rect x="74" y="52" width="12" height="20" rx="4" fill="#3d2a00" stroke="#eab308" strokeWidth="1"/>
      <line x1="17" y1="58" x2="23" y2="58" stroke="#eab308" strokeWidth="0.8" opacity="0.6"/>
      <line x1="17" y1="62" x2="23" y2="62" stroke="#eab308" strokeWidth="0.8" opacity="0.6"/>
      <line x1="77" y1="58" x2="83" y2="58" stroke="#eab308" strokeWidth="0.8" opacity="0.6"/>
      <line x1="77" y1="62" x2="83" y2="62" stroke="#eab308" strokeWidth="0.8" opacity="0.6"/>
      <rect x="36" y="75" width="28" height="8" rx="3" fill="#1a1000" stroke="#ca8a04" strokeWidth="0.8"/>
      <line x1="42" y1="75" x2="42" y2="83" stroke="#eab308" strokeWidth="0.6" opacity="0.5"/>
      <line x1="50" y1="75" x2="50" y2="83" stroke="#eab308" strokeWidth="0.6" opacity="0.5"/>
      <line x1="58" y1="75" x2="58" y2="83" stroke="#eab308" strokeWidth="0.6" opacity="0.5"/>
      <ellipse cx="50" cy="96" rx="22" ry="5" fill="#eab308" opacity="0.15"/>
    </motion.svg>
  );
}
