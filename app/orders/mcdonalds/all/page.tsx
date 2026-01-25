'use client';

import { useState, useEffect } from 'react';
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

export default function AllOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    // Check if already authenticated in this session
    const authStatus = sessionStorage.getItem('orders_authenticated');
    if (authStatus === 'true') {
      setIsAuthenticated(true);
      fetchOrders();
    } else {
      setIsLoading(false);
    }
  }, []);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    
    if (password === 'xcode') {
      setIsAuthenticated(true);
      sessionStorage.setItem('orders_authenticated', 'true');
      fetchOrders();
    } else {
      setPasswordError('Incorrect password. Please try again.');
      setPassword('');
    }
  };

  const fetchOrders = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/orders/all');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch orders');
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch orders. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-8">
          <div className="mb-8">
            <Link
              href="/orders/mcdonalds"
              className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline mb-4"
            >
              ← Back to McDonald&apos;s
            </Link>
            <h1 className="text-3xl font-bold mb-2 text-black dark:text-zinc-50">
              All Orders
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400">
              Please enter the password to view all orders
            </p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-black dark:text-zinc-50">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter password"
                autoFocus
              />
            </div>
            {passwordError && (
              <div className="p-3 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded-lg text-sm">
                {passwordError}
              </div>
            )}
            <button
              type="submit"
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              Submit
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <Link
            href="/orders/mcdonalds"
            className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline mb-4"
          >
            ← Back to McDonald&apos;s
          </Link>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold mb-2 text-black dark:text-zinc-50">
                All Orders
              </h1>
              <p className="text-lg text-zinc-600 dark:text-zinc-400">
                View all submitted McDonald&apos;s breakfast orders
              </p>
            </div>
            <button
              onClick={fetchOrders}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Loading...' : 'Refresh'}
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-xl text-zinc-600 dark:text-zinc-400">Loading orders...</p>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded-lg">
            {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-zinc-900 rounded-lg shadow-md">
            <p className="text-xl text-zinc-600 dark:text-zinc-400">No orders found</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-md overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-zinc-100 dark:bg-zinc-800 border-b border-zinc-300 dark:border-zinc-700">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50 border-r border-zinc-300 dark:border-zinc-700">
                    Order ID
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50 border-r border-zinc-300 dark:border-zinc-700">
                    Date & Time
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50 border-r border-zinc-300 dark:border-zinc-700">
                    Customer Name
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50 border-r border-zinc-300 dark:border-zinc-700">
                    Items
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-black dark:text-zinc-50">
                    Special Instructions
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order, index) => (
                  <tr
                    key={order.id}
                    className={`border-b border-zinc-200 dark:border-zinc-700 ${
                      index % 2 === 0
                        ? 'bg-white dark:bg-zinc-900'
                        : 'bg-zinc-50 dark:bg-zinc-800'
                    }`}
                  >
                    <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300 border-r border-zinc-300 dark:border-zinc-700">
                      {order.id.slice(-8)}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300 border-r border-zinc-300 dark:border-zinc-700 whitespace-nowrap">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300 border-r border-zinc-300 dark:border-zinc-700">
                      {order.customer.name}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300 border-r border-zinc-300 dark:border-zinc-700">
                      {order.items.map((item, idx) => (
                        <div key={idx}>
                          {item.quantity} × {item.name}
                        </div>
                      ))}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300">
                      {order.specialInstructions || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
