const express = require('express');
const { body, param, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all products (public with optional auth)
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      category, 
      condition,
      min_price,
      max_price,
      min_quantity,
      location,
      search,
      seller_id
    } = req.query;

    const offset = (page - 1) * limit;
    let whereClause = 'WHERE p.status = $1';
    const params = ['active'];
    let paramIndex = 2;

    if (category) {
      whereClause += ` AND p.category = $${paramIndex++}`;
      params.push(category);
    }

    if (condition) {
      whereClause += ` AND p.condition = $${paramIndex++}`;
      params.push(condition);
    }

    if (min_price) {
      whereClause += ` AND p.price_per_unit >= $${paramIndex++}`;
      params.push(min_price);
    }

    if (max_price) {
      whereClause += ` AND p.price_per_unit <= $${paramIndex++}`;
      params.push(max_price);
    }

    if (min_quantity) {
      whereClause += ` AND p.quantity >= $${paramIndex++}`;
      params.push(min_quantity);
    }

    if (location) {
      whereClause += ` AND p.location ILIKE $${paramIndex++}`;
      params.push(`%${location}%`);
    }

    if (seller_id) {
      whereClause += ` AND p.seller_id = $${paramIndex++}`;
      params.push(seller_id);
    }

    if (search) {
      whereClause += ` AND (p.title ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    // Get total count
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM products p ${whereClause}`,
      params
    );
    const totalCount = parseInt(countResult.rows[0].count);

    // Get products
    const result = await pool.query(
      `SELECT p.*, u.company_name as seller_company, u.email as seller_email
       FROM products p
       JOIN users u ON p.seller_id = u.id
       ${whereClause}
       ORDER BY p.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
      [...params, limit, offset]
    );

    res.json({
      products: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT p.*, u.company_name as seller_company, u.email as seller_email,
              u.first_name as seller_first_name, u.last_name as seller_last_name
       FROM products p
       JOIN users u ON p.seller_id = u.id
       WHERE p.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ product: result.rows[0] });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// Create product (seller only)
router.post('/', authenticate, authorize('seller', 'admin'), [
  body('title').trim().isLength({ min: 3, max: 500 }),
  body('category').trim().isLength({ min: 1 }),
  body('condition').isIn(['new', 'like_new', 'good', 'fair', 'salvage']),
  body('quantity').isInt({ min: 1 }),
  body('price_per_unit').isFloat({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      category,
      condition,
      quantity,
      price_per_unit,
      location,
      images,
      min_order_quantity,
      bulk_discount_threshold,
      bulk_discount_percentage
    } = req.body;

    const result = await pool.query(
      `INSERT INTO products (seller_id, title, description, category, condition, quantity, price_per_unit, location, images, min_order_quantity, bulk_discount_threshold, bulk_discount_percentage)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [req.user.id, title, description, category, condition, quantity, price_per_unit, location, images || [], min_order_quantity || 1, bulk_discount_threshold, bulk_discount_percentage]
    );

    res.status(201).json({ product: result.rows[0] });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Update product (seller only, own products)
router.put('/:id', authenticate, authorize('seller', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      category,
      condition,
      quantity,
      price_per_unit,
      location,
      images,
      status,
      min_order_quantity,
      bulk_discount_threshold,
      bulk_discount_percentage
    } = req.body;

    // Check ownership
    const checkResult = await pool.query('SELECT seller_id FROM products WHERE id = $1', [id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (checkResult.rows[0].seller_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this product' });
    }

    const result = await pool.query(
      `UPDATE products 
       SET title = $1, description = $2, category = $3, condition = $4, quantity = $5, 
           price_per_unit = $6, location = $7, images = $8, status = $9,
           min_order_quantity = $10, bulk_discount_threshold = $11, bulk_discount_percentage = $12,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $13
       RETURNING *`,
      [title, description, category, condition, quantity, price_per_unit, location, images, status, min_order_quantity, bulk_discount_threshold, bulk_discount_percentage, id]
    );

    res.json({ product: result.rows[0] });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// Delete product (seller only, own products)
router.delete('/:id', authenticate, authorize('seller', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check ownership
    const checkResult = await pool.query('SELECT seller_id FROM products WHERE id = $1', [id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (checkResult.rows[0].seller_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this product' });
    }

    await pool.query('DELETE FROM products WHERE id = $1', [id]);
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// Get seller's products
router.get('/seller/my-products', authenticate, authorize('seller', 'admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE seller_id = $1';
    const params = [req.user.id];
    let paramIndex = 2;

    if (status) {
      whereClause += ` AND status = $${paramIndex++}`;
      params.push(status);
    }

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM products ${whereClause}`,
      params
    );
    const totalCount = parseInt(countResult.rows[0].count);

    const result = await pool.query(
      `SELECT p.*, 
              (SELECT COUNT(*) FROM offers WHERE product_id = p.id AND status = 'pending') as pending_offers
       FROM products p
       ${whereClause}
       ORDER BY p.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
      [...params, limit, offset]
    );

    res.json({
      products: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    console.error('Get seller products error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

module.exports = router;