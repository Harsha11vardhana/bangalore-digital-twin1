import type { ReactNode } from 'react';
import { memo } from 'react';
import { motion } from 'framer-motion';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  scanline?: boolean;
  delay?: number;
  onClick?: () => void;
}

/**
 * Base glassmorphism surface used across panels, cards, and the AI command
 * center. Keeps blur/border/shadow consistent so the HUD reads as one system.
 */
function GlassCard({ children, className = '', scanline = false, delay = 0, onClick }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClick}
      className={`glass-panel ${scanline ? 'hud-scanline' : ''} ${className}`}
    >
      {children}
    </motion.div>
  );
}

export default memo(GlassCard);
