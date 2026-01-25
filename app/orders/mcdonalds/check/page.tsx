'use client';

import { useState } from 'react';
import Link from 'next/link';

interface Order {
  id: string;
  customer: {
    name: string;
  };
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  specialInstructions: string;
  total: number;
  createdAt: string;
}

export default function CheckOrderPage() {
  const [name, setName] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a name to search');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSearched(true);

    try {
      const response = await fetch(`/api/orders/check?name=${encodeURIComponent(name)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to check orders');
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check orders. Please try again.');
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <Link
            href="/orders/mcdonalds"
            className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline mb-4"
          >
            ← Back to McDonald&apos;s
          </Link>
          <h1 className="text-4xl font-bold mb-2 text-black dark:text-zinc-50">
            Check Order
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            Enter your name to find your orders
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <form onSubmit={handleSearch} className="mb-8">
            <div className="flex gap-4">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="flex-1 px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>

          {error && (
            <div className="mb-6 p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded-lg">
              {error}
            </div>
          )}

          {searched && !isLoading && (
            <>
              {orders.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-zinc-900 rounded-lg shadow-md">
                  <p className="text-xl text-zinc-600 dark:text-zinc-400">
                    No orders found for &quot;{name}&quot;
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <h2 className="text-2xl font-semibold text-black dark:text-zinc-50">
                    Found {orders.length} order{orders.length !== 1 ? 's' : ''}
                  </h2>
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-white dark:bg-zinc-900 rounded-lg shadow-md p-6"
                    >
                      <div className="mb-4">
                        <h3 className="text-xl font-semibold text-black dark:text-zinc-50 mb-2">
                          Order #{order.id.slice(-8)}
                        </h3>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <div className="mb-4">
                        <h4 className="font-semibold text-black dark:text-zinc-50 mb-2">
                          Customer Name:
                        </h4>
                        <p className="text-zinc-600 dark:text-zinc-400">
                          {order.customer.name}
                        </p>
                      </div>

                      <div className="mb-4">
                        <h4 className="font-semibold text-black dark:text-zinc-50 mb-2">
                          Items:
                        </h4>
                        <div className="space-y-2">
                          {order.items.map((item, index) => (
                            <div
                              key={index}
                              className="flex justify-between text-zinc-600 dark:text-zinc-400"
                            >
                              <span>
                                {item.quantity} × {item.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {order.specialInstructions && (
                        <div className="mb-4">
                          <h4 className="font-semibold text-black dark:text-zinc-50 mb-2">
                            Special Instructions:
                          </h4>
                          <p className="text-zinc-600 dark:text-zinc-400">
                            {order.specialInstructions}
                          </p>
                        </div>
                      )}

                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
