'use client';

import { useState } from 'react';
import Link from 'next/link';
import FindOddOneOutGame from './findoddoneout';
import MatchGame from './match';

type GameCategory = 'color' | null;
type GameType = 'match' | 'complement' | 'findoddoneout' | null;

export default function GameSelection() {
  const [selectedCategory, setSelectedCategory] = useState<GameCategory>(null);
  const [selectedGame, setSelectedGame] = useState<GameType>(null);

  // If a game is selected, render that game component
  if (selectedGame === 'findoddoneout') {
    return <FindOddOneOutGame onBack={() => setSelectedGame(null)} />;
  }

  if (selectedGame === 'match' || selectedGame === 'complement') {
    return <MatchGame gameMode={selectedGame} onBack={() => setSelectedGame(null)} />;
  }

  // Show color game selection
  if (selectedCategory === 'color') {
    return (
      <div className="flex min-h-[100dvh] min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-4 pb-[env(safe-area-inset-bottom)] sm:p-6">
        <div className="text-center max-w-3xl w-full">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 text-black dark:text-zinc-50">
            Color Games
          </h1>
          <p className="text-base sm:text-lg mb-6 sm:mb-8 text-zinc-600 dark:text-zinc-400">
            Choose a game to play:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6 mb-6 sm:mb-8">
            <button
              onClick={() => setSelectedGame('match')}
              className="min-h-[44px] px-4 sm:px-6 py-6 sm:py-8 rounded-lg transition-colors font-semibold text-left border-2 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800 border-blue-300 dark:border-blue-700 active:scale-[0.98] touch-manipulation"
            >
              <div className="font-bold text-xl sm:text-2xl mb-1 sm:mb-2">Match</div>
              <div className="text-xs sm:text-sm opacity-90">Find the matching color</div>
            </button>
            <button
              onClick={() => setSelectedGame('complement')}
              className="min-h-[44px] px-4 sm:px-6 py-6 sm:py-8 rounded-lg transition-colors font-semibold text-left border-2 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 hover:bg-purple-200 dark:hover:bg-purple-800 border-purple-300 dark:border-purple-700 active:scale-[0.98] touch-manipulation"
            >
              <div className="font-bold text-xl sm:text-2xl mb-1 sm:mb-2">Complement</div>
              <div className="text-xs sm:text-sm opacity-90">Find the complementary color</div>
            </button>
            <button
              onClick={() => setSelectedGame('findoddoneout')}
              className="min-h-[44px] px-4 sm:px-6 py-6 sm:py-8 rounded-lg transition-colors font-semibold text-left border-2 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800 border-green-300 dark:border-green-700 active:scale-[0.98] touch-manipulation"
            >
              <div className="font-bold text-xl sm:text-2xl mb-1 sm:mb-2">Find Odd One Out</div>
              <div className="text-xs sm:text-sm opacity-90">Find the different colored block</div>
            </button>
          </div>
          <button
            onClick={() => setSelectedCategory(null)}
            className="min-h-[44px] px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 active:scale-[0.98] touch-manipulation"
          >
            Back to Categories
          </button>
        </div>
      </div>
    );
  }

  // Show game category selection screen
  return (
    <div className="flex min-h-[100dvh] min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-4 pb-[env(safe-area-inset-bottom)] sm:p-6">
      <div className="text-center max-w-3xl w-full">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 text-black dark:text-zinc-50">
          Games
        </h1>
        <p className="text-base sm:text-lg mb-6 sm:mb-8 text-zinc-600 dark:text-zinc-400">
          Choose a game category:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6 mb-6 sm:mb-8">
          <button
            onClick={() => setSelectedCategory('color')}
            className="min-h-[44px] px-4 sm:px-6 py-8 sm:py-12 rounded-lg transition-colors font-semibold text-left border-2 bg-gradient-to-br from-red-500 via-yellow-500 to-blue-500 text-white hover:opacity-90 border-transparent active:scale-[0.98] touch-manipulation"
          >
            <div className="font-bold text-2xl sm:text-3xl mb-1 sm:mb-2">Color</div>
            <div className="text-xs sm:text-sm opacity-90">Color vision and perception games</div>
          </button>
          <button
            disabled
            className="min-h-[44px] px-4 sm:px-6 py-8 sm:py-12 rounded-lg transition-colors font-semibold text-left border-2 bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 border-gray-300 dark:border-gray-700 opacity-50 cursor-not-allowed"
          >
            <div className="font-bold text-2xl sm:text-3xl mb-1 sm:mb-2">More Coming Soon</div>
            <div className="text-xs sm:text-sm opacity-90">Additional game categories</div>
          </button>
        </div>
        <Link
          href="/"
          className="inline-block min-h-[44px] px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 active:scale-[0.98] touch-manipulation"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
