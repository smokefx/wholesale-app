const express = require('express');
const { body, param, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Submit an offer (buyer only)
router.post('/', authenticate, authorize('buyer', 'admin'), [
  body('product_id').isUUID(),
  body('offered_price').isFloat({ min: 0 }),
  body('quantity').isInt({ min: 1 }),
  body('message').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { product_id, offered_price, quantity, message } = req.body;

    // Check product exists and has enough quantity
    const productResult = await pool.query(
      'SELECT seller_id, quantity, price_per_unit, status FROM products WHERE id = $1',
      [product_id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = productResult.rows[0];

    if (product.status !== 'active') {
      return res.status(400).json({ error: 'Product is not available' });
    }

    if (product.seller_id === req.user.id) {
      return res.status(400).json({ error: 'Cannot make offer on your own product' });
    }

    if (product.quantity < quantity) {
      return res.status(400).json({ error: 'Not enough quantity available' });
    }

    // Create offer
    const result = await pool.query(
      `INSERT INTO offers (product_id, buyer_id, offered_price, quantity, message, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING *`,
      [product_id, req.user.id, offered_price, quantity, message]
    );

    res.status(201).json({ offer: result.rows[0] });
  } catch (error) {
    console.error('Create offer error:', error);
    res.status(500).json({ error: 'Failed to create offer' });
  }
});

// Get buyer's offers
router.get('/buyer/my-offers', authenticate, authorize('buyer', 'admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE o.buyer_id = $1';
    const params = [req.user.id];
    let paramIndex = 2;

    if (status) {
      whereClause += ` AND o.status = $${paramIndex++}`;
      params.push(status);
    }

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM offers o ${whereClause}`,
      params
    );
    const totalCount = parseInt(countResult.rows[0].count);

    const result = await pool.query(
      `SELECT o.*, p.title as product_title, p.images as product_images, 
              u.company_name as seller_company
       FROM offers o
       JOIN products p ON o.product_id = p.id
       JOIN users u ON p.seller_id = u.id
       ${whereClause}
       ORDER BY o.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
      [...params, limit, offset]
    );

    res.json({
      offers: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    console.error('Get buyer offers error:', error);
    res.status(500).json({ error: 'Failed to fetch offers' });
  }
});

// Get offers on seller's products
router.get('/seller/received', authenticate, authorize('seller', 'admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE p.seller_id = $1';
    const params = [req.user.id];
    let paramIndex = 2;

    if (status) {
      whereClause += ` AND o.status = $${paramIndex++}`;
      params.push(status);
    }

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM offers o 
       JOIN products p ON o.product_id = p.id ${whereClause}`,
      params
    );
    const totalCount = parseInt(countResult.rows[0].count);

    const result = await pool.query(
      `SELECT o.*, p.title as product_title, p.images as product_images, p.price_per_unit as listing_price,
              u.company_name as buyer_company, u.email as buyer_email
       FROM offers o
       JOIN products p ON o.product_id = p.id
       JOIN users u ON o.buyer_id = u.id
       ${whereClause}
       ORDER BY o.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
      [...params, limit, offset]
    );

    res.json({
      offers: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    console.error('Get seller offers error:', error);
    res.status(500).json({ error: 'Failed to fetch offers' });
  }
});

// Get single offer
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT o.*, p.title as product_title, p.images as product_images, p.seller_id,
              buyer.company_name as buyer_company, seller.company_name as seller_company
       FROM offers o
       JOIN products p ON o.product_id = p.id
       JOIN users buyer ON o.buyer_id = buyer.id
       JOIN users seller ON p.seller_id = seller.id
       WHERE o.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    const offer = result.rows[0];

    // Check authorization
    if (offer.buyer_id !== req.user.id && offer.seller_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to view this offer' });
    }

    res.json({ offer });
  } catch (error) {
    console.error('Get offer error:', error);
    res.status(500).json({ error: 'Failed to fetch offer' });
  }
});

// Accept offer (seller only)
router.post('/:id/accept', authenticate, authorize('seller', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;

    // Get offer with product info
    const offerResult = await pool.query(
      `SELECT o.*, p.seller_id, p.quantity as available_quantity 
       FROM offers o 
       JOIN products p ON o.product_id = p.id 
       WHERE o.id = $1`,
      [id]
    );

    if (offerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    const offer = offerResult.rows[0];

    if (offer.seller_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (offer.status !== 'pending' && offer.status !== 'countered') {
      return res.status(400).json({ error: 'Offer cannot be accepted' });
    }

    if (offer.available_quantity < offer.quantity) {
      return res.status(400).json({ error: 'Not enough quantity available' });
    }

    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Update offer status
      await client.query(
        `UPDATE offers SET status = 'accepted', responded_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
        [id]
      );

      // Create order
      const totalAmount = (offer.counter_price || offer.offered_price) * offer.quantity;
      const invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      const orderResult = await client.query(
        `INSERT INTO orders (product_id, buyer_id, seller_id, offer_id, agreed_price, quantity, total_amount, invoice_number, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending_payment')
         RETURNING *`,
        [offer.product_id, offer.buyer_id, offer.seller_id, id, offer.counter_price || offer.offered_price, offer.quantity, totalAmount, invoiceNumber]
      );

      // Update product quantity
      await client.query(
        `UPDATE products SET quantity = quantity - $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
        [offer.quantity, offer.product_id]
      );

      // If quantity reaches 0, mark as sold
      await client.query(
        `UPDATE products SET status = 'sold' WHERE id = $1 AND quantity = 0`,
        [offer.product_id]
      );

      // Reject other pending offers for this product if insufficient quantity remains
      await client.query(
        `UPDATE offers SET status = 'rejected', responded_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
         WHERE product_id = $1 AND status = 'pending' AND quantity > (SELECT quantity FROM products WHERE id = $1)`,
        [offer.product_id]
      );

      await client.query('COMMIT');

      res.json({ 
        message: 'Offer accepted successfully',
        offer: { ...offer, status: 'accepted' },
        order: orderResult.rows[0]
      });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Accept offer error:', error);
    res.status(500).json({ error: 'Failed to accept offer' });
  }
});

// Counter offer (seller only)
router.post('/:id/counter', authenticate, authorize('seller', 'admin'), [
  body('counter_price').isFloat({ min: 0 }),
  body('counter_quantity').optional().isInt({ min: 1 }),
  body('counter_message').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { counter_price, counter_quantity, counter_message } = req.body;

    const offerResult = await pool.query(
      `SELECT o.*, p.seller_id FROM offers o JOIN products p ON o.product_id = p.id WHERE o.id = $1`,
      [id]
    );

    if (offerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    const offer = offerResult.rows[0];

    if (offer.seller_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (offer.status !== 'pending') {
      return res.status(400).json({ error: 'Offer cannot be countered' });
    }

    const result = await pool.query(
      `UPDATE offers 
       SET status = 'countered', counter_price = $1, counter_quantity = $2, counter_message = $3,
           responded_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [counter_price, counter_quantity || offer.quantity, counter_message, id]
    );

    res.json({ offer: result.rows[0] });
  } catch (error) {
    console.error('Counter offer error:', error);
    res.status(500).json({ error: 'Failed to counter offer' });
  }
});

// Reject offer (seller only)
router.post('/:id/reject', authenticate, authorize('seller', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;

    const offerResult = await pool.query(
      `SELECT o.*, p.seller_id FROM offers o JOIN products p ON o.product_id = p.id WHERE o.id = $1`,
      [id]
    );

    if (offerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    const offer = offerResult.rows[0];

    if (offer.seller_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (offer.status !== 'pending' && offer.status !== 'countered') {
      return res.status(400).json({ error: 'Offer cannot be rejected' });
    }

    await pool.query(
      `UPDATE offers SET status = 'rejected', responded_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [id]
    );

    res.json({ message: 'Offer rejected successfully' });
  } catch (error) {
    console.error('Reject offer error:', error);
    res.status(500).json({ error: 'Failed to reject offer' });
  }
});

// Withdraw offer (buyer only)
router.post('/:id/withdraw', authenticate, authorize('buyer', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;

    const offerResult = await pool.query('SELECT * FROM offers WHERE id = $1', [id]);

    if (offerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    const offer = offerResult.rows[0];

    if (offer.buyer_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (offer.status !== 'pending' && offer.status !== 'countered') {
      return res.status(400).json({ error: 'Offer cannot be withdrawn' });
    }

    await pool.query(
      `UPDATE offers SET status = 'withdrawn', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [id]
    );

    res.json({ message: 'Offer withdrawn successfully' });
  } catch (error) {
    console.error('Withdraw offer error:', error);
    res.status(500).json({ error: 'Failed to withdraw offer' });
  }
});

module.exports = router;