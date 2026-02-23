# WholesaleHub

A B2B Inventory Liquidation Platform connecting sellers with excess inventory to buyers looking for wholesale deals.

## Features

- **User Authentication**: Secure JWT-based auth with role-based access (buyer/seller)
- **Product Management**: Sellers can list, edit, and manage inventory
- **Bulk Upload**: CSV/Excel import for mass product creation
- **Offer System**: Buyers can make offers, sellers can accept/counter/reject
- **Order Management**: Complete order lifecycle from offer to delivery
- **Search & Filter**: Find products by category, condition, price, location
- **Responsive Design**: Mobile-friendly React frontend

## Tech Stack

- **Backend**: Node.js, Express.js, PostgreSQL
- **Frontend**: React, Tailwind CSS, React Query, Zustand
- **Database**: PostgreSQL 15
- **File Storage**: Local (configurable for S3)
- **Containerization**: Docker & Docker Compose

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local development)
- PostgreSQL 15+ (for local development)

### Docker Setup (Recommended)

1. Clone the repository:
```bash
git clone <repository-url>
cd wholesale-app
```

2. Create environment file:
```bash
cp .env.example .env
# Edit .env with your settings
```

3. Start all services:
```bash
docker-compose up -d
```

4. Access the application:
   - Frontend: http://localhost
   - Backend API: http://localhost:3000/api
   - API Health Check: http://localhost:3000/api/health

### Local Development Setup

#### Backend

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. Run database migrations:
```bash
npm run migrate
```

5. Start development server:
```bash
npm run dev
```

The backend will run on http://localhost:3000

#### Frontend

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm start
```

The frontend will run on http://localhost:3001

## Environment Variables

### Backend (.env)

```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=wholesale_db
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your-secret-key-min-32-characters
```

### Frontend (.env)

```env
REACT_APP_API_URL=http://localhost:3000/api
```

## API Documentation

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get current user |
| PUT | /api/auth/profile | Update profile |
| PUT | /api/auth/password | Change password |

### Products

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/products | List all products (public) |
| GET | /api/products/:id | Get single product |
| POST | /api/products | Create product (seller) |
| PUT | /api/products/:id | Update product (seller) |
| DELETE | /api/products/:id | Delete product (seller) |
| GET | /api/products/seller/my-products | Get seller's products |

### Offers

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/offers | Submit offer (buyer) |
| GET | /api/offers/buyer/my-offers | Get buyer's offers |
| GET | /api/offers/seller/received | Get offers on seller's products |
| GET | /api/offers/:id | Get single offer |
| POST | /api/offers/:id/accept | Accept offer (seller) |
| POST | /api/offers/:id/counter | Counter offer (seller) |
| POST | /api/offers/:id/reject | Reject offer (seller) |
| POST | /api/offers/:id/withdraw | Withdraw offer (buyer) |

### Orders

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/orders/buyer/my-orders | Get buyer's orders |
| GET | /api/orders/seller/my-orders | Get seller's orders |
| GET | /api/orders/:id | Get single order |
| PUT | /api/orders/:id/status | Update order status |
| PUT | /api/orders/:id/shipping | Update shipping address |
| GET | /api/orders/stats/overview | Get order statistics |

### Upload

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/upload/images | Upload product images |
| POST | /api/upload/products | Bulk upload via CSV/Excel |
| GET | /api/upload/template | Download CSV template |

## Database Schema

See [database/schema.sql](database/schema.sql) for the complete schema definition.

### Key Tables

- **users**: User accounts (buyers, sellers, admins)
- **products**: Inventory listings
- **offers**: Buy offers on products
- **orders**: Completed transactions
- **product_views**: Analytics tracking

## Bulk Upload Format

CSV/Excel files should include these columns:

| Column | Required | Description |
|--------|----------|-------------|
| title | Yes | Product name |
| description | No | Product description |
| category | Yes | Product category |
| condition | Yes | new/like_new/good/fair/salvage |
| quantity | Yes | Available quantity |
| price_per_unit | Yes | Price per unit |
| location | No | Location/city |
| images | No | Comma-separated URLs |
| min_order_quantity | No | Minimum order (default: 1) |
| bulk_discount_threshold | No | Qty for discount |
| bulk_discount_percentage | No | Discount percentage |

## User Roles

### Buyer
- Browse products
- Submit offers
- Manage orders
- View order history

### Seller
- List products
- Manage inventory
- Review offers
- Process orders
- Bulk upload products

### Admin
- All buyer and seller permissions
- User management
- System administration

## Development

### Running Tests

Backend:
```bash
cd backend
npm test
```

Frontend:
```bash
cd frontend
npm test
```

### Database Migrations

```bash
cd backend
npm run migrate
```

## Production Deployment

1. Update environment variables for production
2. Use strong JWT_SECRET (min 32 characters)
3. Configure PostgreSQL with proper backups
4. Set up file storage (S3 recommended for images)
5. Use HTTPS for all communications
6. Configure rate limiting appropriately

## License

MIT

## Support

For issues and feature requests, please open an issue on GitHub.
