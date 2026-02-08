'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center min-h-14 sm:h-16 gap-2">
          <div className="flex items-center min-w-0">
            <Link
              href="/"
              className="text-base sm:text-xl font-bold text-black dark:text-zinc-50 hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate"
            >
              Home
            </Link>
          </div>
          <div className="flex items-center gap-1 sm:gap-4 flex-shrink-0">
            <Link
              href="/orders"
              className={`min-h-[44px] min-w-[44px] sm:min-w-0 inline-flex items-center justify-center px-3 sm:px-4 py-2 rounded-lg transition-colors touch-manipulation ${
                pathname === '/orders' || pathname?.startsWith('/orders/')
                  ? 'bg-yellow-500 text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              Orders
            </Link>
            <Link
              href="/game"
              className={`min-h-[44px] min-w-[44px] sm:min-w-0 inline-flex items-center justify-center px-3 sm:px-4 py-2 rounded-lg transition-colors touch-manipulation ${
                pathname === '/game' || pathname?.startsWith('/game/')
                  ? 'bg-blue-600 text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              Games
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
