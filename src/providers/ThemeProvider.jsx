'use client';

import { useEffect } from 'react';
import { useUIStore } from '@/store/uiStore';

export function ThemeProvider({ children }) {
  const initTheme = useUIStore((state) => state.initTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return <>{children}</>;
}
export default ThemeProvider;

