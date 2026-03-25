import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function ArenaBackground() {
  const [isNight, setIsNight] = useState(false);
  const [stars] = useState(() =>
    Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 0.5,
      delay: Math.random() * 3,
    }))
  );

  useEffect(() => {
    const check = () => {
      const h = new Date().getUTCHours();
      setIsNight(h >= 18 || h < 6);
    };
    check();
    const interval = setInterval(check, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="arena-bg">
      {/* Day gradient */}
      <motion.div
        className="arena-bg-day"
        animate={{ opacity: isNight ? 0 : 1 }}
        transition={{ duration: 3 }}
      />
      {/* Night gradient */}
      <motion.div
        className="arena-bg-night"
        animate={{ opacity: isNight ? 1 : 0 }}
        transition={{ duration: 3 }}
      />
      {/* Stars (night only) */}
      <motion.div
        className="arena-stars"
        animate={{ opacity: isNight ? 1 : 0 }}
        transition={{ duration: 3 }}
      >
        {stars.map(star => (
          <motion.div
            key={star.id}
            className="star"
            style={{ left: `${star.x}%`, top: `${star.y}%`, width: star.size, height: star.size }}
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2 + star.delay, repeat: Infinity, delay: star.delay }}
          />
        ))}
      </motion.div>
    </div>
  );
}
