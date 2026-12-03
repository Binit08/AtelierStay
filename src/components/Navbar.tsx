'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

interface NavbarProps {
  onFocusSearch?: () => void;
}

const NAV_ITEMS = [
  { label: 'Compare', href: '/' },
  { label: 'Suppliers', href: '/suppliers' },
  { label: 'Workflows', href: '/workflows' },
  { label: 'Scenarios', href: '/scenarios' },
] as const;

/** Three-column editorial navigation bar with responsive mobile route links. */
export function Navbar({ onFocusSearch }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleFindMyStay = () => {
    if (pathname === '/' && onFocusSearch) {
      onFocusSearch();
      return;
    }
    router.push('/?focus=city');
  };

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-white/25 bg-white/35 px-6 py-4 backdrop-blur-md md:px-12 md:py-5">
      <div className="mx-auto grid max-w-[1280px] grid-cols-2 items-center md:grid-cols-3">
        <div className="flex items-center">
          <Link href="/" className="font-serif text-[28px] leading-none tracking-tight text-[#0f172a] md:text-[30px]">
            AtelierStay<sup className="ml-0.5 text-sm">®</sup>
          </Link>
        </div>

        <div className="hidden items-center justify-center gap-10 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[14px] font-medium transition-opacity ${
                  active
                    ? 'text-[#0f172a] underline decoration-black/40 underline-offset-8'
                    : 'text-[#0f172a]/75 hover:text-[#0f172a]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleFindMyStay}
            className="pill-button cursor-pointer bg-black px-5 py-2 text-[13px] font-medium text-white md:px-6 md:py-2.5 md:text-[14px]"
          >
            Find my stay
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-center gap-5 border-t border-black/5 pt-2.5 md:hidden">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`text-xs font-medium ${
                active ? 'text-[#0f172a] underline underline-offset-4' : 'text-[#0f172a]/70'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
