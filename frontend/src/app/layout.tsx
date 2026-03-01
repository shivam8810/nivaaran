import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import LoadFallbackCSS from '../components/LoadFallbackCSS';

export const metadata: Metadata = {
  title: 'Nivaaran — Register. Track. Resolve.',
  description: 'AI-powered civic issue reporting and public service management platform',
};

const criticalStyles = `
  html{scroll-behavior:smooth;box-sizing:border-box;}
  *,*::before,*::after{box-sizing:inherit;}
  body{margin:0;min-height:100vh;font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#fff;color:#0f172a;line-height:1.5;-webkit-font-smoothing:antialiased;}
  a{color:#1a205a;text-decoration:none;}
  a:hover{text-decoration:underline;}
  button{cursor:pointer;font-family:inherit;}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className="min-h-screen antialiased bg-white text-slate-900"
        style={{ margin: 0, minHeight: '100vh', fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', background: '#ffffff', color: '#0f172a', lineHeight: 1.5 }}
      >
        <style dangerouslySetInnerHTML={{ __html: criticalStyles }} />
        <LoadFallbackCSS />
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
