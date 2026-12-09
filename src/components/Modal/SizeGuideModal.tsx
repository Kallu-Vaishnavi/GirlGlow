import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, Ruler } from 'lucide-react';
import { MOTION_DURATION } from '@/motion/tokens';
import { modalPanelVariants } from '@/motion/variants';
import { useOverlayBehavior } from '@/hooks/useOverlayBehavior';
import './ModalSheet.css';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
  isDenim?: boolean;
}

const APPAREL_ROWS = [
  { size: 'XS', bust: '32"', waist: '26"', hip: '35"' },
  { size: 'S', bust: '34"', waist: '28"', hip: '37"' },
  { size: 'M', bust: '36"', waist: '30"', hip: '39"' },
  { size: 'L', bust: '38"', waist: '32"', hip: '41"' },
  { size: 'XL', bust: '40"', waist: '34"', hip: '43"' },
  { size: 'XXL', bust: '42"', waist: '36"', hip: '45"' },
];

const DENIM_ROWS = [
  { size: '26', waist: '26–27"', hip: '35–36"', inseam: '30"' },
  { size: '28', waist: '28–29"', hip: '37–38"', inseam: '30"' },
  { size: '30', waist: '30–31"', hip: '39–40"', inseam: '30.5"' },
  { size: '32', waist: '32–33"', hip: '41–42"', inseam: '31"' },
  { size: '34', waist: '34–35"', hip: '43–44"', inseam: '31"' },
];

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({
  open,
  onClose,
  isDenim = false,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  useOverlayBehavior(open, onClose);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="gg-sheet-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION_DURATION.dropdown }}
          onClick={onClose}
        >
          <motion.div
            className="gg-sheet-panel glass-modal"
            role="dialog"
            aria-modal="true"
            aria-label="GirlGlow Size Guide"
            variants={prefersReducedMotion ? undefined : modalPanelVariants}
            initial={prefersReducedMotion ? undefined : 'hidden'}
            animate={prefersReducedMotion ? undefined : 'visible'}
            exit={prefersReducedMotion ? undefined : 'exit'}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="gg-sheet-grab" aria-hidden="true" />
            <div className="gg-sheet-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Ruler size={18} color="var(--color-walnut)" aria-hidden="true" />
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.55rem', fontWeight: 500 }}>
                  {isDenim ? 'Denim Size Guide' : 'Apparel Size Guide'}
                </h2>
              </div>
              <button
                type="button"
                className="gg-icon-btn"
                onClick={onClose}
                aria-label="Close size guide"
              >
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <p style={{ marginTop: '12px', fontSize: '0.84rem', color: 'var(--color-grey)' }}>
              Standard garment measurements in inches (representative studio sizing reference).
            </p>

            {isDenim ? (
              <table className="gg-size-table">
                <thead>
                  <tr>
                    <th>Size</th>
                    <th>Waist</th>
                    <th>Hip</th>
                    <th>Inseam</th>
                  </tr>
                </thead>
                <tbody>
                  {DENIM_ROWS.map((r) => (
                    <tr key={r.size}>
                      <td><strong>{r.size}</strong></td>
                      <td>{r.waist}</td>
                      <td>{r.hip}</td>
                      <td>{r.inseam}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="gg-size-table">
                <thead>
                  <tr>
                    <th>Size</th>
                    <th>Bust</th>
                    <th>Waist</th>
                    <th>Hip</th>
                  </tr>
                </thead>
                <tbody>
                  {APPAREL_ROWS.map((r) => (
                    <tr key={r.size}>
                      <td><strong>{r.size}</strong></td>
                      <td>{r.bust}</td>
                      <td>{r.waist}</td>
                      <td>{r.hip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
