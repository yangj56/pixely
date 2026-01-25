import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customer, items, specialInstructions, total } = body;

    // Validate required fields
    if (!customer || !customer.name) {
      return NextResponse.json(
        { error: 'Customer name is required' },
        { status: 400 }
      );
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Order must contain at least one item' },
        { status: 400 }
      );
    }

    // Connect to MongoDB
    const client = await clientPromise;
    const db = client.db('findone'); // Database name
    const ordersCollection = db.collection('orders');

    // Create order document
    const orderDocument = {
      customer: {
        name: customer.name,
      },
      items: items.map((item: { name: string; quantity: number; price: number }) => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
      })),
      specialInstructions: specialInstructions || '',
      total: total,
      createdAt: new Date(),
    };

    // Insert order into database
    const result = await ordersCollection.insertOne(orderDocument);

    return NextResponse.json(
      {
        success: true,
        orderId: result.insertedId.toString(),
        message: 'Order submitted successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error submitting order:', error);
    return NextResponse.json(
      { error: 'Failed to submit order. Please try again.' },
      { status: 500 }
    );
  }
}
