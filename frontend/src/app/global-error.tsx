'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#f8fafc', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <div style={{ maxWidth: 400, width: '100%', background: 'white', borderRadius: 16, border: '1px solid #e2e8f0', padding: 32, textAlign: 'center' }}>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>Application error</h1>
          <p style={{ color: '#64748b', fontSize: 14, marginBottom: 24 }}>Something went wrong. Try refreshing the page.</p>
          <button
            onClick={reset}
            style={{ padding: '10px 20px', background: '#1a205a', color: 'white', border: 'none', borderRadius: 8, fontWeight: 500, cursor: 'pointer' }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
