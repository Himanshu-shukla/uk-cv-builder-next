import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'UK CV Builder | ATS Resume Tool',
  description: 'A FlowCV-style UK CV builder with ATS scoring, job tailoring, cover letters and job tracker.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
