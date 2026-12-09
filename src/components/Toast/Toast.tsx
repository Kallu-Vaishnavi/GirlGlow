import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import './Toast.css';

export const Toast: React.FC = () => {
  const { toast } = useStore();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          className={`gg-toast gg-toast--${toast.tone ?? 'default'}`}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.22 }}
        >
          {toast.tone === 'success' && <CheckCircle2 size={16} aria-hidden="true" />}
          {toast.tone === 'error' && <AlertCircle size={16} aria-hidden="true" />}
          {(!toast.tone || toast.tone === 'default') && <Info size={16} aria-hidden="true" />}
          <span>{toast.text}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
