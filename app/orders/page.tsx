'use client';

import Link from 'next/link';

export default function OrdersPage() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4 text-black dark:text-zinc-50">
            Orders
          </h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
            Choose a restaurant to place or manage your orders
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link
            href="/orders/mcdonalds"
            className="p-6 bg-white dark:bg-zinc-900 rounded-lg shadow-md hover:shadow-lg transition-shadow group"
          >
            <div className="flex items-center justify-center mb-4">
              <div className="w-20 h-20 bg-yellow-500 rounded-full flex items-center justify-center text-3xl font-bold text-white">
                M
              </div>
            </div>
            <h2 className="text-2xl font-semibold mb-3 text-black dark:text-zinc-50 text-center">
              McDonald&apos;s
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4 text-center">
              Order breakfast items, check your orders, or view all orders
            </p>
            <div className="text-center">
              <span className="inline-block px-4 py-2 bg-yellow-500 text-white rounded-lg group-hover:bg-yellow-600 transition-colors text-sm font-medium">
                Select →
              </span>
            </div>
          </Link>

          {/* Placeholder for future restaurants */}
          <div className="p-6 bg-white dark:bg-zinc-900 rounded-lg shadow-md opacity-50">
            <div className="flex items-center justify-center mb-4">
              <div className="w-20 h-20 bg-gray-400 rounded-full flex items-center justify-center text-3xl font-bold text-white">
                ?
              </div>
            </div>
            <h2 className="text-2xl font-semibold mb-3 text-black dark:text-zinc-50 text-center">
              Coming Soon
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4 text-center">
              More restaurants coming soon
            </p>
            <div className="text-center">
              <button className="px-4 py-2 bg-gray-600 text-white rounded-lg cursor-not-allowed text-sm font-medium">
                Unavailable
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
