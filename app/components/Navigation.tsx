'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link
              href="/"
              className="text-xl font-bold text-black dark:text-zinc-50 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Home
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              href="/orders"
              className={`px-4 py-2 rounded-lg transition-colors ${
                pathname === '/orders' || pathname?.startsWith('/orders/')
                  ? 'bg-yellow-500 text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              Orders
            </Link>
            <Link
              href="/game"
              className={`px-4 py-2 rounded-lg transition-colors ${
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
