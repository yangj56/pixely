'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4 text-black dark:text-zinc-50">
            Welcome
          </h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
            Discover interactive experiences and explore various activities
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          <div className="p-6 bg-white dark:bg-zinc-900 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <h2 className="text-2xl font-semibold mb-3 text-black dark:text-zinc-50">
              Color Games
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              Test your color vision and perception with engaging interactive games
            </p>
            <Link
              href="/game"
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Play Now →
            </Link>
          </div>

          <div className="p-6 bg-white dark:bg-zinc-900 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <h2 className="text-2xl font-semibold mb-3 text-black dark:text-zinc-50">
              Features
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              Explore various features and tools designed to enhance your experience
            </p>
            <button className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium opacity-50 cursor-not-allowed">
              Coming Soon
            </button>
          </div>

          <div className="p-6 bg-white dark:bg-zinc-900 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <h2 className="text-2xl font-semibold mb-3 text-black dark:text-zinc-50">
              About
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              Learn more about our platform and what we offer
            </p>
            <button className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium opacity-50 cursor-not-allowed">
              Coming Soon
            </button>
          </div>
        </div>

        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4 text-black dark:text-zinc-50">
            Get Started
          </h2>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-6">
            Choose an activity to begin your journey
          </p>
          <Link
            href="/game"
            className="inline-block px-8 py-4 bg-blue-600 text-white text-lg rounded-lg hover:bg-blue-700 transition-colors font-semibold"
          >
            Explore Games
          </Link>
        </div>
      </main>
    </div>
  );
}
