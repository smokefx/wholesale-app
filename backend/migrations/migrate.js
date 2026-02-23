const pool = require('../config/database');

async function initializeDatabase() {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL CHECK (role IN ('buyer', 'seller', 'admin')),
        company_name VARCHAR(255),
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        phone VARCHAR(50),
        address TEXT,
        city VARCHAR(100),
        state VARCHAR(100),
        zip_code VARCHAR(20),
        country VARCHAR(100),
        is_active BOOLEAN DEFAULT true,
        email_verified BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Products table
    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(500) NOT NULL,
        description TEXT,
        category VARCHAR(100) NOT NULL,
        condition VARCHAR(50) NOT NULL CHECK (condition IN ('new', 'like_new', 'good', 'fair', 'salvage')),
        quantity INTEGER NOT NULL CHECK (quantity >= 0),
        price_per_unit DECIMAL(12, 2) NOT NULL CHECK (price_per_unit >= 0),
        location VARCHAR(255),
        images TEXT[],
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'sold', 'reserved', 'inactive')),
        min_order_quantity INTEGER DEFAULT 1,
        bulk_discount_threshold INTEGER,
        bulk_discount_percentage DECIMAL(5, 2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Offers table
    await client.query(`
      CREATE TABLE IF NOT EXISTS offers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        buyer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        offered_price DECIMAL(12, 2) NOT NULL CHECK (offered_price >= 0),
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'countered', 'withdrawn')),
        message TEXT,
        counter_price DECIMAL(12, 2),
        counter_quantity INTEGER,
        counter_message TEXT,
        expires_at TIMESTAMP,
        responded_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Orders table
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id UUID NOT NULL REFERENCES products(id) ON DELETE SET NULL,
        buyer_id UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
        seller_id UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
        offer_id UUID REFERENCES offers(id) ON DELETE SET NULL,
        agreed_price DECIMAL(12, 2) NOT NULL CHECK (agreed_price >= 0),
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        total_amount DECIMAL(14, 2) NOT NULL,
        status VARCHAR(30) DEFAULT 'pending_payment' CHECK (status IN ('pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'disputed', 'refunded')),
        shipping_address TEXT,
        shipping_method VARCHAR(100),
        tracking_number VARCHAR(255),
        invoice_number VARCHAR(100) UNIQUE,
        payment_method VARCHAR(50),
        payment_status VARCHAR(30) DEFAULT 'pending',
        notes TEXT,
        shipped_at TIMESTAMP,
        delivered_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create indexes for performance
    await client.query(`CREATE INDEX IF NOT EXISTS idx_products_seller ON products(seller_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_products_category ON products(category)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_products_status ON products(status)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_products_price ON products(price_per_unit)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_products_location ON products(location)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_offers_product ON offers(product_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_offers_buyer ON offers(buyer_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_offers_status ON offers(status)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_orders_seller ON orders(seller_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)`);

    await client.query('COMMIT');
    console.log('Database initialized successfully');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Database initialization failed:', err);
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { initializeDatabase };