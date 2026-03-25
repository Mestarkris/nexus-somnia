import { motion } from "framer-motion";
import type { Mood } from "../../hooks/useNexus";

export default function PrimeCreature({ mood: _mood = "SLEEPING", size = 180 }: { mood?: Mood; size?: number }) {
  return (
    <motion.svg
      width={size} height={size * 1.1} viewBox="0 0 160 180"
      animate={{ scale: [1, 1.04, 1], opacity: [0.9, 1, 0.9] }}
      transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" as const }}
    >
      <ellipse cx="80" cy="105" rx="55" ry="60" fill="#12082a" stroke="#a855f7" strokeWidth="2"/>
      <ellipse cx="80" cy="105" rx="42" ry="46" fill="#1a0f35" stroke="#7c3aed" strokeWidth="1"/>
      <ellipse cx="62" cy="85" rx="18" ry="24" fill="#c084fc" opacity="0.15"/>
      <ellipse cx="80" cy="105" rx="28" ry="30" fill="#6d28d9" opacity="0.5"/>
      <circle cx="80" cy="65" r="7" fill="#3b82f6" stroke="#60a5fa" strokeWidth="1.5"/>
      <circle cx="80" cy="65" r="3" fill="#93c5fd"/>
      <circle cx="115" cy="105" r="7" fill="#ef4444" stroke="#f87171" strokeWidth="1.5"/>
      <circle cx="115" cy="105" r="3" fill="#fca5a5"/>
      <circle cx="80" cy="145" r="7" fill="#22c55e" stroke="#4ade80" strokeWidth="1.5"/>
      <circle cx="80" cy="145" r="3" fill="#86efac"/>
      <circle cx="45" cy="105" r="7" fill="#eab308" stroke="#fbbf24" strokeWidth="1.5"/>
      <circle cx="45" cy="105" r="3" fill="#fef08a"/>
      <line x1="80" y1="72" x2="80" y2="88" stroke="#a855f7" strokeWidth="1" opacity="0.5"/>
      <line x1="108" y1="105" x2="96" y2="105" stroke="#a855f7" strokeWidth="1" opacity="0.5"/>
      <line x1="80" y1="138" x2="80" y2="122" stroke="#a855f7" strokeWidth="1" opacity="0.5"/>
      <line x1="52" y1="105" x2="64" y2="105" stroke="#a855f7" strokeWidth="1" opacity="0.5"/>
      <ellipse cx="68" cy="100" rx="8" ry="9" fill="#0f0520"/>
      <ellipse cx="92" cy="100" rx="8" ry="9" fill="#0f0520"/>
      <ellipse cx="69" cy="99" rx="4" ry="5" fill="#a855f7"/>
      <ellipse cx="93" cy="99" rx="4" ry="5" fill="#a855f7"/>
      <circle cx="70" cy="97" r="2" fill="#e879f9"/>
      <circle cx="94" cy="97" r="2" fill="#e879f9"/>
      <circle cx="71" cy="96" r="1" fill="white"/>
      <circle cx="95" cy="96" r="1" fill="white"/>
      <polygon points="60,58 55,38 65,55" fill="#a855f7" opacity="0.9"/>
      <polygon points="80,52 80,30 86,50" fill="#c084fc" opacity="0.9"/>
      <polygon points="100,58 105,38 95,55" fill="#a855f7" opacity="0.9"/>
      <circle cx="60" cy="58" r="3" fill="#e879f9"/>
      <circle cx="80" cy="52" r="4" fill="#f0abfc"/>
      <circle cx="100" cy="58" r="3" fill="#e879f9"/>
      <path d="M 65 118 Q 80 130 95 118" stroke="#c084fc" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d="M 28 88 Q 10 75 15 60 Q 25 75 38 85 Z" fill="#6d28d9" opacity="0.7" stroke="#a855f7" strokeWidth="1"/>
      <path d="M 132 88 Q 150 75 145 60 Q 135 75 122 85 Z" fill="#6d28d9" opacity="0.7" stroke="#a855f7" strokeWidth="1"/>
      <ellipse cx="80" cy="168" rx="42" ry="8" fill="#a855f7" opacity="0.1"/>
    </motion.svg>
  );
}
