'use client';

import { useEffect } from 'react';

export default function LoadFallbackCSS() {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const href = '/fallback.css?v=3';
    if (document.querySelector(`link[href="${href}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }, []);
  return null;
}
