import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import './FAB.css';

interface FABProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  style?: React.CSSProperties;
}

export function FAB({ icon: Icon, label, onClick, style }: FABProps) {
  return (
    <motion.button
      className="fab glass glass--3"
      onClick={onClick}
      aria-label={label}
      style={style}
      whileTap={{ scale: 0.92 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <Icon size={22} strokeWidth={1.8} />
    </motion.button>
  );
}
