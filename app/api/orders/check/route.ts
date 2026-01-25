import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const name = searchParams.get('name');

    if (!name) {
      return NextResponse.json(
        { error: 'Name parameter is required' },
        { status: 400 }
      );
    }

    // Connect to MongoDB
    const client = await clientPromise;
    const db = client.db('findone');
    const ordersCollection = db.collection('orders');

    // Find orders by customer name (case-insensitive)
    const orders = await ordersCollection
      .find({
        'customer.name': { $regex: new RegExp(name, 'i') },
      })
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
    console.error('Error checking orders:', error);
    return NextResponse.json(
      { error: 'Failed to check orders. Please try again.' },
      { status: 500 }
    );
  }
}
