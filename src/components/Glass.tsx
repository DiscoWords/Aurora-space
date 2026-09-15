import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import './Glass.css';

type GlassLevel = 1 | 2 | 3 | 4;

export function GlassCard({
  level = 2,
  className = '',
  children,
  ...rest
}: { level?: GlassLevel; className?: string } & HTMLMotionProps<'div'>) {
  return (
    <motion.div className={`glass glass--${level} glass-card ${className}`} {...rest}>
      {children}
    </motion.div>
  );
}

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'danger' | 'ghost' | 'icon';
}

export const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(
  ({ variant = 'default', className = '', children, ...rest }, ref) => {
    const variantClass = variant === 'default' ? '' : `glass-button--${variant}`;
    return (
      <button ref={ref} className={`glass-button ${variantClass} ${className}`} {...rest}>
        {children}
      </button>
    );
  }
);
GlassButton.displayName = 'GlassButton';

export function GlassInput({
  label,
  ...rest
}: { label?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="glass-input-wrap">
      {label && <label className="glass-input-label">{label}</label>}
      <input className="glass-input" {...rest} />
    </div>
  );
}

export function GlassTextarea({
  label,
  ...rest
}: { label?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="glass-input-wrap">
      {label && <label className="glass-input-label">{label}</label>}
      <textarea className="glass-textarea" {...rest} />
    </div>
  );
}

export function GlassChip({
  selected,
  color,
  children,
  ...rest
}: { selected?: boolean; color?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`glass-chip ${selected ? 'glass-chip--selected' : ''}`} {...rest}>
      {color && <span className="glass-chip__dot" style={{ background: color }} />}
      {children}
    </button>
  );
}
