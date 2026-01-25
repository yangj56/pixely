# FindOne

A Next.js web application featuring interactive color games and a McDonald's breakfast ordering system.

## Features

### 🎮 Color Games
- **Match Game**: Find the matching color from a selection
- **Complement Game**: Find the complementary color
- **Find Odd One Out**: Identify the different colored block

### 🍔 McDonald's Breakfast Ordering System
- **Step-by-Step Ordering**: 
  - Step 1: Choose main course (required)
  - Step 2: Choose sides (optional) - Hash Brown, Corn
  - Step 3: Choose drinks (optional) - Various beverages
  - Step 4: Review and submit order
- **Order Management**:
  - Create new orders
  - Check orders by customer name
  - View all orders (password protected)
- **Singapore McDonald's Menu**: Authentic breakfast items from McDonald's Singapore

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: MongoDB
- **UI**: Dark mode support

## Getting Started

### Prerequisites

- Node.js 18+ 
- MongoDB connection string

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd findone
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory:
```env
MONGODB_URI=your_mongodb_connection_string
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
app/
├── page.tsx                 # Landing page
├── game/                     # Color games
│   ├── page.tsx             # Game selection
│   ├── match.tsx            # Match game component
│   └── findoddoneout.tsx    # Find odd one out game
├── orders/                   # Order management
│   ├── page.tsx             # Restaurant selection
│   └── mcdonalds/
│       ├── page.tsx         # McDonald's options
│       ├── create/          # Create order (step-by-step)
│       ├── check/           # Check order by name
│       └── all/             # View all orders (password: xcode)
└── api/
    └── orders/              # Order API endpoints
        ├── route.ts         # POST - Create order
        ├── check/route.ts   # GET - Check orders by name
        └── all/route.ts     # GET - Get all orders

lib/
└── mongodb.ts               # MongoDB connection utility
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Order System Details

### Creating an Order
1. Navigate to Orders → McDonald's → Create Order
2. Follow the step-by-step process:
   - Select main course items
   - Optionally add sides
   - Optionally add drinks
   - Review and enter your name
   - Submit order

### Checking Orders
- Navigate to Orders → McDonald's → Check Order
- Enter your name to find all your orders

### Viewing All Orders
- Navigate to Orders → McDonald's → All Orders
- Enter password: `xcode`
- View all orders in a simple table format for easy data extraction

## Database Schema

Orders are stored in MongoDB with the following structure:
```typescript
{
  customer: {
    name: string
  },
  items: Array<{
    name: string,
    quantity: number,
    price: number,
    category: 'main' | 'side' | 'drink'
  }>,
  specialInstructions: string,
  total: number,
  createdAt: Date
}
```

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [MongoDB Documentation](https://www.mongodb.com/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## License

Private project
