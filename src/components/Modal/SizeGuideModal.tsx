import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, Ruler } from 'lucide-react';
import { MOTION_DURATION } from '@/motion/tokens';
import { modalPanelVariants } from '@/motion/variants';
import { useOverlayBehavior } from '@/hooks/useOverlayBehavior';
import { useStore } from '@/context/StoreContext';
import './ModalSheet.css';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
  isDenim?: boolean;
}

const APPAREL_ROWS = [
  { size: 'XS', bust: 32, waist: 26, hip: 35 },
  { size: 'S', bust: 34, waist: 28, hip: 37 },
  { size: 'M', bust: 36, waist: 30, hip: 39 },
  { size: 'L', bust: 38, waist: 32, hip: 41 },
  { size: 'XL', bust: 40, waist: 34, hip: 43 },
  { size: 'XXL', bust: 42, waist: 36, hip: 45 },
];

const DENIM_ROWS = [
  { size: '26', waistMin: 26, waistMax: 27, hipMin: 35, hipMax: 36, inseam: 30 },
  { size: '28', waistMin: 28, waistMax: 29, hipMin: 37, hipMax: 38, inseam: 30 },
  { size: '30', waistMin: 30, waistMax: 31, hipMin: 39, hipMax: 40, inseam: 30.5 },
  { size: '32', waistMin: 32, waistMax: 33, hipMin: 41, hipMax: 42, inseam: 31 },
  { size: '34', waistMin: 34, waistMax: 35, hipMin: 43, hipMax: 44, inseam: 31 },
];

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({
  open,
  onClose,
  isDenim = false,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { localeConfig, setLocaleConfig } = useStore();
  const unit = localeConfig.measurementUnit;
  useOverlayBehavior(open, onClose);

  const fmtSingle = (val: number) =>
    unit === 'cm' ? `${Math.round(val * 2.54)} cm` : `${val}"`;

  const fmtRange = (a: number, b: number) =>
    unit === 'cm'
      ? `${Math.round(a * 2.54)}–${Math.round(b * 2.54)} cm`
      : `${a}–${b}"`;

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

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginTop: '12px' }}>
              <p style={{ fontSize: '0.84rem', color: 'var(--color-grey)' }}>
                Standard garment measurements in {unit === 'cm' ? 'centimetres' : 'inches'} (studio sizing reference).
              </p>
              <div style={{ display: 'inline-flex', gap: '4px', padding: '3px', borderRadius: 'var(--radius-xs)', backgroundColor: 'var(--color-pearl-white)', border: '1px solid var(--color-border)' }}>
                <button
                  type="button"
                  onClick={() => setLocaleConfig({ measurementUnit: 'inches' })}
                  style={{
                    padding: '4px 10px',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    backgroundColor: unit === 'inches' ? 'var(--color-soft-black)' : 'transparent',
                    color: unit === 'inches' ? 'var(--color-white)' : 'var(--color-graphite)',
                    borderRadius: 'var(--radius-xs)',
                  }}
                >
                  IN
                </button>
                <button
                  type="button"
                  onClick={() => setLocaleConfig({ measurementUnit: 'cm' })}
                  style={{
                    padding: '4px 10px',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    backgroundColor: unit === 'cm' ? 'var(--color-soft-black)' : 'transparent',
                    color: unit === 'cm' ? 'var(--color-white)' : 'var(--color-graphite)',
                    borderRadius: 'var(--radius-xs)',
                  }}
                >
                  CM
                </button>
              </div>
            </div>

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
                      <td>{fmtRange(r.waistMin, r.waistMax)}</td>
                      <td>{fmtRange(r.hipMin, r.hipMax)}</td>
                      <td>{fmtSingle(r.inseam)}</td>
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
                      <td>{fmtSingle(r.bust)}</td>
                      <td>{fmtSingle(r.waist)}</td>
                      <td>{fmtSingle(r.hip)}</td>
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
