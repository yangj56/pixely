'use client';

import Link from 'next/link';

export default function McDonaldsPage() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="max-w-6xl mx-auto px-4 py-16">
        <div className="mb-8">
          <Link
            href="/orders"
            className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline mb-4"
          >
            ← Back to Orders
          </Link>
          <h1 className="text-4xl font-bold mb-2 text-black dark:text-zinc-50">
            McDonald&apos;s
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            Manage your McDonald&apos;s breakfast orders
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Link
            href="/orders/mcdonalds/create"
            className="p-8 bg-white dark:bg-zinc-900 rounded-lg shadow-md hover:shadow-lg transition-shadow group text-center"
          >
            <div className="text-5xl mb-4">🍔</div>
            <h2 className="text-2xl font-semibold mb-3 text-black dark:text-zinc-50">
              Create Order
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              Place a new breakfast order with your favorite items
            </p>
            <div className="inline-block px-6 py-3 bg-green-600 text-white rounded-lg group-hover:bg-green-700 transition-colors font-semibold">
              Create Order →
            </div>
          </Link>

          <Link
            href="/orders/mcdonalds/check"
            className="p-8 bg-white dark:bg-zinc-900 rounded-lg shadow-md hover:shadow-lg transition-shadow group text-center"
          >
            <div className="text-5xl mb-4">🔍</div>
            <h2 className="text-2xl font-semibold mb-3 text-black dark:text-zinc-50">
              Check Order
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              Look up your order by entering your name
            </p>
            <div className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg group-hover:bg-blue-700 transition-colors font-semibold">
              Check Order →
            </div>
          </Link>

          <Link
            href="/orders/mcdonalds/all"
            className="p-8 bg-white dark:bg-zinc-900 rounded-lg shadow-md hover:shadow-lg transition-shadow group text-center"
          >
            <div className="text-5xl mb-4">📋</div>
            <h2 className="text-2xl font-semibold mb-3 text-black dark:text-zinc-50">
              All Orders
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              View all submitted orders in the system
            </p>
            <div className="inline-block px-6 py-3 bg-purple-600 text-white rounded-lg group-hover:bg-purple-700 transition-colors font-semibold">
              View All →
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}
