import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MOTION_DURATION, MOTION_EASE } from '@/motion/tokens';
import './ToggleSwitch.css';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  label,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div
      className="gg-switch-row"
      onClick={() => onChange(!checked)}
    >
      <span className="gg-switch-label">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={`gg-switch ${checked ? 'gg-switch--on' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          onChange(!checked);
        }}
      >
        <motion.span
          className="gg-switch__thumb"
          animate={{ x: checked ? 20 : 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: MOTION_DURATION.micro, ease: MOTION_EASE.precision }
          }
        />
      </button>
    </div>
  );
};
