import type { ReactNode } from 'react';
import { HeroVideoBackground } from './HeroVideoBackground';
import { Navbar } from './Navbar';

interface EditorialShellProps {
  children: ReactNode;
  onFocusSearch?: () => void;
}

/** Shared AtelierStay editorial layout with video backdrop, navbar, and footer. */
export function EditorialShell({ children, onFocusSearch }: EditorialShellProps) {
  return (
    <div id="top" className="relative flex min-h-screen flex-col">
      <HeroVideoBackground />
      <Navbar onFocusSearch={onFocusSearch} />
      <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center px-6 pt-32 pb-16">
        {children}
      </main>
      <footer className="pointer-events-none w-full py-6 text-center text-[11px] uppercase tracking-widest text-[#0f172a]/50">
        AtelierStay® • Orchestrated with Temporal
      </footer>
    </div>
  );
}
