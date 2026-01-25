'use client';

import { useState } from 'react';
import Link from 'next/link';

interface OrderItem {
  name: string;
  quantity: number;
  category: 'main' | 'side' | 'drink';
}

const mainCourses = [
  { id: 'big-breakfast', name: 'Big Breakfast®' },
  { id: 'breakfast-deluxe', name: 'Breakfast Deluxe' },
  { id: 'hotcakes', name: 'Hotcakes' },
  { id: 'hotcakes-sausage', name: 'Hotcakes with Sausage' },
  { id: 'breakfast-wrap-chicken-sausage', name: 'Breakfast Wrap Chicken Sausage' },
  { id: 'breakfast-wrap-chicken-ham', name: 'Breakfast Wrap Chicken Ham' },
  { id: 'egg-mcmuffin', name: 'Egg McMuffin®' },
  { id: 'chicken-muffin', name: 'Chicken Muffin' },
  { id: 'sausage-mcmuffin', name: 'Sausage McMuffin®' },
  { id: 'chicken-muffin-egg', name: 'Chicken Muffin with Egg' },
  { id: 'sausage-mcmuffin-egg', name: 'Sausage McMuffin® with Egg' },
  { id: 'scrambled-egg-burger-sausage', name: 'Scrambled Egg Burger with Sausage' },
  { id: 'scrambled-egg-burger-chicken', name: 'Scrambled Egg Burger with Chicken' },
  { id: 'double-sausage-mcmuffin', name: 'Double Sausage McMuffin®' },
  { id: 'double-sausage-mcmuffin-egg', name: 'Double Sausage McMuffin® with Egg' },
];

const sides = [
  { id: 'hash-brown', name: 'Hash Brown' },
  { id: 'corn', name: 'Corn' },
];

const drinks = [
  { id: 'coca-cola', name: 'Coca-Cola®' },
  { id: 'coca-cola-zero', name: 'Coca-Cola® Zero Sugar' },
  { id: 'sprite', name: 'Sprite®' },
  { id: 'iced-milo', name: 'Iced MILO®' },
  { id: 'jasmine-green-tea', name: 'Jasmine Green Tea' },
  { id: 'iced-lemon-tea', name: 'Iced Lemon Tea' },
  { id: 'milk', name: 'Low-Fat Hi-Calcium Milk' },
  { id: 'hot-milo', name: 'Hot MILO®' },
  { id: 'hot-tea', name: 'Hot Tea' },
  { id: 'mccafe-coffee', name: 'McCafé® Premium Roast Coffee' },
  { id: 'mccafe-americano', name: 'McCafé® Americano' },
  { id: 'mccafe-cappuccino', name: 'McCafé® Cappuccino' },
  { id: 'mccafe-latte', name: 'McCafé® Latte' },
  { id: 'mccafe-iced-latte', name: 'McCafé® Iced Latte' },
];

type Step = 'main' | 'side' | 'drink' | 'review';

export default function CreateOrderPage() {
  const [currentStep, setCurrentStep] = useState<Step>('main');
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addToOrder = (itemName: string, category: 'main' | 'side' | 'drink') => {
    const existingItem = orderItems.find(orderItem => orderItem.name === itemName && orderItem.category === category);
    if (existingItem) {
      setOrderItems(orderItems.map(orderItem =>
        orderItem.name === itemName && orderItem.category === category
          ? { ...orderItem, quantity: orderItem.quantity + 1 }
          : orderItem
      ));
    } else {
      setOrderItems([...orderItems, { name: itemName, quantity: 1, category }]);
    }
  };

  const removeFromOrder = (itemName: string, category: 'main' | 'side' | 'drink') => {
    const existingItem = orderItems.find(orderItem => orderItem.name === itemName && orderItem.category === category);
    if (existingItem && existingItem.quantity > 1) {
      setOrderItems(orderItems.map(orderItem =>
        orderItem.name === itemName && orderItem.category === category
          ? { ...orderItem, quantity: orderItem.quantity - 1 }
          : orderItem
      ));
    } else {
      setOrderItems(orderItems.filter(orderItem => !(orderItem.name === itemName && orderItem.category === category)));
    }
  };

  const getMainCourses = () => orderItems.filter(item => item.category === 'main');
  const getSides = () => orderItems.filter(item => item.category === 'side');
  const getDrinks = () => orderItems.filter(item => item.category === 'drink');

  const handleNext = () => {
    if (currentStep === 'main') {
      setCurrentStep('side');
      setError(null);
    } else if (currentStep === 'side') {
      setCurrentStep('drink');
      setError(null);
    } else if (currentStep === 'drink') {
      setCurrentStep('review');
      setError(null);
    }
  };

  const handleBack = () => {
    if (currentStep === 'side') {
      setCurrentStep('main');
    } else if (currentStep === 'drink') {
      setCurrentStep('side');
    } else if (currentStep === 'review') {
      setCurrentStep('drink');
    }
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!customerName.trim()) {
      setError('Please enter your name');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer: {
            name: customerName.trim(),
          },
          items: orderItems.map(item => ({
            name: item.name,
            quantity: item.quantity,
            price: 0, // No price display
            category: item.category,
          })),
          specialInstructions,
          total: 0, // No total display
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit order');
      }

      setIsSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit order. Please try again.');
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-8 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-3xl font-bold mb-4 text-black dark:text-zinc-50">
            Order Submitted!
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 mb-6">
            Thank you for your order, {customerName}! We&apos;ll prepare your McDonald&apos;s breakfast and contact you soon.
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-500 mb-6">
            Your order has been submitted successfully.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => {
                setIsSubmitted(false);
                setOrderItems([]);
                setCustomerName('');
                setSpecialInstructions('');
                setCurrentStep('main');
              }}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Place Another Order
            </button>
            <Link
              href="/orders/mcdonalds"
              className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors inline-block"
            >
              Back to McDonald&apos;s
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const renderStepContent = () => {
    if (currentStep === 'main') {
      return (
        <div>
          <h2 className="text-3xl font-bold mb-6 text-black dark:text-zinc-50 text-center">
            Step 1: Choose Your Main Course (Optional)
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mainCourses.map((item) => {
              const orderItem = orderItems.find(oi => oi.name === item.name && oi.category === 'main');
              const quantity = orderItem?.quantity || 0;
              return (
                <div
                  key={item.id}
                  className="p-6 bg-white dark:bg-zinc-900 rounded-lg shadow-md hover:shadow-lg transition-shadow border-2 border-transparent hover:border-yellow-500"
                >
                  <h3 className="text-lg font-semibold text-black dark:text-zinc-50 mb-4 text-center">
                    {item.name}
                  </h3>
                  <div className="flex items-center justify-center gap-3">
                    {quantity > 0 && (
                      <>
                        <button
                          onClick={() => removeFromOrder(item.name, 'main')}
                          className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-bold"
                        >
                          −
                        </button>
                        <span className="text-xl font-bold text-black dark:text-zinc-50 min-w-[2rem] text-center">
                          {quantity}
                        </span>
                      </>
                    )}
                    <button
                      onClick={() => addToOrder(item.name, 'main')}
                      className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors font-medium"
                    >
                      {quantity > 0 ? '+' : 'Add'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (currentStep === 'side') {
      return (
        <div>
          <h2 className="text-3xl font-bold mb-6 text-black dark:text-zinc-50 text-center">
            Step 2: Choose Your Side (Optional)
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sides.map((item) => {
              const orderItem = orderItems.find(oi => oi.name === item.name && oi.category === 'side');
              const quantity = orderItem?.quantity || 0;
              return (
                <div
                  key={item.id}
                  className="p-6 bg-white dark:bg-zinc-900 rounded-lg shadow-md hover:shadow-lg transition-shadow border-2 border-transparent hover:border-yellow-500"
                >
                  <h3 className="text-lg font-semibold text-black dark:text-zinc-50 mb-4 text-center">
                    {item.name}
                  </h3>
                  <div className="flex items-center justify-center gap-3">
                    {quantity > 0 && (
                      <>
                        <button
                          onClick={() => removeFromOrder(item.name, 'side')}
                          className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-bold"
                        >
                          −
                        </button>
                        <span className="text-xl font-bold text-black dark:text-zinc-50 min-w-[2rem] text-center">
                          {quantity}
                        </span>
                      </>
                    )}
                    <button
                      onClick={() => addToOrder(item.name, 'side')}
                      className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors font-medium"
                    >
                      {quantity > 0 ? '+' : 'Add'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (currentStep === 'drink') {
      return (
        <div>
          <h2 className="text-3xl font-bold mb-6 text-black dark:text-zinc-50 text-center">
            Step 3: Choose Your Drink (Optional)
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {drinks.map((item) => {
              const orderItem = orderItems.find(oi => oi.name === item.name && oi.category === 'drink');
              const quantity = orderItem?.quantity || 0;
              return (
                <div
                  key={item.id}
                  className="p-6 bg-white dark:bg-zinc-900 rounded-lg shadow-md hover:shadow-lg transition-shadow border-2 border-transparent hover:border-yellow-500"
                >
                  <h3 className="text-lg font-semibold text-black dark:text-zinc-50 mb-4 text-center">
                    {item.name}
                  </h3>
                  <div className="flex items-center justify-center gap-3">
                    {quantity > 0 && (
                      <>
                        <button
                          onClick={() => removeFromOrder(item.name, 'drink')}
                          className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-bold"
                        >
                          −
                        </button>
                        <span className="text-xl font-bold text-black dark:text-zinc-50 min-w-[2rem] text-center">
                          {quantity}
                        </span>
                      </>
                    )}
                    <button
                      onClick={() => addToOrder(item.name, 'drink')}
                      className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors font-medium"
                    >
                      {quantity > 0 ? '+' : 'Add'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (currentStep === 'review') {
      return (
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-6 text-black dark:text-zinc-50 text-center">
            Step 4: Review Your Order
          </h2>
          
          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-6 mb-6">
            {getMainCourses().length > 0 && (
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-black dark:text-zinc-50 mb-3">
                  Main Course
                </h3>
                <div className="space-y-2">
                  {getMainCourses().map((item) => (
                    <div key={`${item.name}-main`} className="flex justify-between items-center p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
                      <span className="text-black dark:text-zinc-50">{item.name}</span>
                      <span className="font-semibold text-black dark:text-zinc-50">× {item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {getSides().length > 0 && (
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-black dark:text-zinc-50 mb-3">
                  Sides
                </h3>
                <div className="space-y-2">
                  {getSides().map((item) => (
                    <div key={`${item.name}-side`} className="flex justify-between items-center p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
                      <span className="text-black dark:text-zinc-50">{item.name}</span>
                      <span className="font-semibold text-black dark:text-zinc-50">× {item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {getDrinks().length > 0 && (
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-black dark:text-zinc-50 mb-3">
                  Drinks
                </h3>
                <div className="space-y-2">
                  {getDrinks().map((item) => (
                    <div key={`${item.name}-drink`} className="flex justify-between items-center p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
                      <span className="text-black dark:text-zinc-50">{item.name}</span>
                      <span className="font-semibold text-black dark:text-zinc-50">× {item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded-lg">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-black dark:text-zinc-50">
                  Name *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-black dark:text-zinc-50">
                  Special Instructions
                </label>
                <textarea
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Any special requests or dietary restrictions..."
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Order'}
              </button>
            </form>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-zinc-50 dark:bg-black">
      <main className="flex-1 overflow-auto max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <Link
            href="/orders/mcdonalds"
            className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline mb-4"
          >
            ← Back to McDonald&apos;s
          </Link>
          <h1 className="text-4xl font-bold mb-2 text-black dark:text-zinc-50">
            Create Order
          </h1>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center">
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                currentStep === 'main' ? 'bg-yellow-500 text-white' : 
                ['side', 'drink', 'review'].includes(currentStep) ? 'bg-green-500 text-white' : 
                'bg-gray-300 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
              }`}>
                1
              </div>
              <span className="ml-2 text-sm font-medium text-black dark:text-zinc-50">Main</span>
            </div>
            <div className={`w-16 h-1 mx-2 ${['side', 'drink', 'review'].includes(currentStep) ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'}`}></div>
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                currentStep === 'side' ? 'bg-yellow-500 text-white' : 
                ['drink', 'review'].includes(currentStep) ? 'bg-green-500 text-white' : 
                'bg-gray-300 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
              }`}>
                2
              </div>
              <span className="ml-2 text-sm font-medium text-black dark:text-zinc-50">Side</span>
            </div>
            <div className={`w-16 h-1 mx-2 ${['drink', 'review'].includes(currentStep) ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'}`}></div>
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                currentStep === 'drink' ? 'bg-yellow-500 text-white' : 
                currentStep === 'review' ? 'bg-green-500 text-white' : 
                'bg-gray-300 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
              }`}>
                3
              </div>
              <span className="ml-2 text-sm font-medium text-black dark:text-zinc-50">Drink</span>
            </div>
            <div className={`w-16 h-1 mx-2 ${currentStep === 'review' ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'}`}></div>
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                currentStep === 'review' ? 'bg-yellow-500 text-white' : 
                'bg-gray-300 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
              }`}>
                4
              </div>
              <span className="ml-2 text-sm font-medium text-black dark:text-zinc-50">Review</span>
            </div>
          </div>
        </div>

        {error && currentStep !== 'review' && (
          <div className="mb-6 p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded-lg max-w-2xl mx-auto">
            {error}
          </div>
        )}

        <div className="mb-24 pb-4">
          {renderStepContent()}
        </div>

        {/* Navigation Buttons */}
        {currentStep !== 'review' && (
          <div className="sticky bottom-0 bg-zinc-50 dark:bg-black border-t border-zinc-200 dark:border-zinc-800 pt-4 px-4 -mx-4 mt-8 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <div className="flex justify-between max-w-2xl mx-auto">
              <button
                onClick={handleBack}
                disabled={currentStep === 'main'}
                className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                ← Back
              </button>
              <button
                onClick={handleNext}
                className="px-6 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors font-semibold"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
