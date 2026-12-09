import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MOTION_EASE } from '@/motion/tokens';

interface KineticTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  mode?: 'words' | 'chars';
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  inView?: boolean;
}

export const KineticText: React.FC<KineticTextProps> = ({
  text,
  as = 'h2',
  mode = 'words',
  className,
  style,
  delay = 0,
  inView = true,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const Tag = as;

  if (prefersReducedMotion) {
    return (
      <Tag className={className} style={style}>
        {text}
      </Tag>
    );
  }

  const units = mode === 'chars' ? Array.from(text) : text.split(' ');
  const stepDelay = mode === 'chars' ? 0.028 : 0.055;

  return (
    <Tag className={className} style={style} aria-label={text}>
      {units.map((unit, idx) => {
        const display =
          mode === 'words'
            ? `${unit}${idx < units.length - 1 ? '\u00A0' : ''}`
            : unit === ' '
            ? '\u00A0'
            : unit;

        return (
          <span
            key={`${unit}-${idx}`}
            aria-hidden="true"
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              verticalAlign: 'bottom',
            }}
          >
            <motion.span
              style={{ display: 'inline-block' }}
              initial={{ y: '105%', opacity: 0 }}
              animate={inView ? undefined : { y: '0%', opacity: 1 }}
              whileInView={inView ? { y: '0%', opacity: 1 } : undefined}
              viewport={inView ? { once: true, amount: 0.25 } : undefined}
              transition={{
                duration: 0.56,
                delay: delay + idx * stepDelay,
                ease: MOTION_EASE.precision,
              }}
            >
              {display}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
};
