'use client';

import { useEffect } from 'react';
import { QueryProvider } from './QueryProvider';
import { ThemeProvider } from './ThemeProvider';
import { ModernToastContainer, toast } from '@/components/common/Toast';
import { ModernConfirmDialog, confirmModal } from '@/components/common/ConfirmDialog';

export default function Providers({ children }) {
  // Override window.alert and window.confirm with modern in-app toast & modal dialogs
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.alert = (message) => {
        const text = typeof message === 'string' ? message : JSON.stringify(message);
        if (/fail|error|invalid|denied|wrong|cannot|already|prohibited|required/i.test(text)) {
          toast.error(text);
        } else if (/success|done|completed|recorded|created|updated/i.test(text)) {
          toast.success(text);
        } else if (/warning|please|confirm|caution/i.test(text)) {
          toast.warning(text);
        } else {
          toast.info(text);
        }
      };

      // Modern asynchronous confirm helper globally attached
      window.confirmModal = confirmModal;

      // Polyfill/intercept synchronous window.confirm with fallback warning
      window.confirm = (message) => {
        console.warn('Native window.confirm invoked synchronously. Use confirmModal() for modern async prompt:', message);
        return window.confirmModal ? true : true;
      };
    }
  }, []);

  return (
    <QueryProvider>
      <ThemeProvider>
        {children}
        <ModernToastContainer />
        <ModernConfirmDialog />
      </ThemeProvider>
    </QueryProvider>
  );
}
