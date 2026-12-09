import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { MOTION_DURATION } from '@/motion/tokens';
import { modalPanelVariants } from '@/motion/variants';
import { useOverlayBehavior } from '@/hooks/useOverlayBehavior';
import { Button } from '@/components/Buttons/Button';
import './ModalSheet.css';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  useOverlayBehavior(open, onCancel);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="gg-sheet-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION_DURATION.dropdown }}
          onClick={onCancel}
        >
          <motion.div
            className="gg-sheet-panel gg-sheet-panel--narrow glass-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-desc"
            variants={prefersReducedMotion ? undefined : modalPanelVariants}
            initial={prefersReducedMotion ? undefined : 'hidden'}
            animate={prefersReducedMotion ? undefined : 'visible'}
            exit={prefersReducedMotion ? undefined : 'exit'}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="gg-sheet-grab" aria-hidden="true" />
            <div className="gg-sheet-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={18} color="var(--color-rosewood)" aria-hidden="true" />
                <h2
                  id="confirm-dialog-title"
                  style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 500 }}
                >
                  {title}
                </h2>
              </div>
              <button
                type="button"
                className="gg-icon-btn"
                onClick={onCancel}
                aria-label="Close confirmation"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <p id="confirm-dialog-desc" style={{ marginTop: '14px', color: 'var(--color-grey)', fontSize: '0.92rem' }}>
              {description}
            </p>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '22px', flexWrap: 'wrap' }}>
              <Button variant="tertiary" type="button" onClick={onCancel}>
                {cancelLabel}
              </Button>
              <Button
                variant="destructive"
                type="button"
                onClick={() => {
                  onConfirm();
                  onCancel();
                }}
              >
                {confirmLabel}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
