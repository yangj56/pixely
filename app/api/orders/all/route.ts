import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    // Connect to MongoDB
    const client = await clientPromise;
    const db = client.db('findone');
    const ordersCollection = db.collection('orders');

    // Get all orders, sorted by most recent first
    const orders = await ordersCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      orders: orders.map((order) => ({
        id: order._id.toString(),
        customer: order.customer,
        items: order.items,
        specialInstructions: order.specialInstructions,
        total: order.total,
        createdAt: order.createdAt,
      })),
    });
  } catch (error) {
    console.error('Error fetching all orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders. Please try again.' },
      { status: 500 }
    );
  }
}
