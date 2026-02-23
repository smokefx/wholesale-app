const express = require('express');
const pool = require('../config/database');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Search products with filters
router.get('/products', optionalAuth, async (req, res) => {
  try {
    const {
      q, // search query
      category,
      condition,
      min_price,
      max_price,
      min_quantity,
      max_quantity,
      location,
      seller_id,
      sort_by = 'created_at',
      sort_order = 'desc',
      page = 1,
      limit = 20
    } = req.query;

    const offset = (page - 1) * limit;
    let whereClause = 'WHERE p.status = $1';
    const params = ['active'];
    let paramIndex = 2;

    // Search query (title, description, category)
    if (q) {
      whereClause += ` AND (p.title ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex} OR p.category ILIKE $${paramIndex})`;
      params.push(`%${q}%`);
      paramIndex++;
    }

    if (category) {
      whereClause += ` AND p.category = $${paramIndex++}`;
      params.push(category);
    }

    if (condition) {
      const conditions = condition.split(',');
      whereClause += ` AND p.condition IN (${conditions.map((_, i) => `$${paramIndex + i}`).join(',')})`;
      params.push(...conditions);
      paramIndex += conditions.length;
    }

    if (min_price) {
      whereClause += ` AND p.price_per_unit >= $${paramIndex++}`;
      params.push(parseFloat(min_price));
    }

    if (max_price) {
      whereClause += ` AND p.price_per_unit <= $${paramIndex++}`;
      params.push(parseFloat(max_price));
    }

    if (min_quantity) {
      whereClause += ` AND p.quantity >= $${paramIndex++}`;
      params.push(parseInt(min_quantity));
    }

    if (max_quantity) {
      whereClause += ` AND p.quantity <= $${paramIndex++}`;
      params.push(parseInt(max_quantity));
    }

    if (location) {
      whereClause += ` AND p.location ILIKE $${paramIndex++}`;
      params.push(`%${location}%`);
    }

    if (seller_id) {
      whereClause += ` AND p.seller_id = $${paramIndex++}`;
      params.push(seller_id);
    }

    // Validate sort column
    const allowedSortColumns = ['created_at', 'price_per_unit', 'quantity', 'title'];
    const sortColumn = allowedSortColumns.includes(sort_by) ? sort_by : 'created_at';
    const sortDirection = sort_order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    // Get total count
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM products p ${whereClause}`,
      params
    );
    const totalCount = parseInt(countResult.rows[0].count);

    // Get products
    const result = await pool.query(
      `SELECT p.*, u.company_name as seller_company
       FROM products p
       JOIN users u ON p.seller_id = u.id
       ${whereClause}
       ORDER BY p.${sortColumn} ${sortDirection}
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
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Get all categories
router.get('/categories', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT category, COUNT(*) as count 
       FROM products 
       WHERE status = 'active' 
       GROUP BY category 
       ORDER BY count DESC`
    );
    res.json({ categories: result.rows });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Get all locations
router.get('/locations', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT DISTINCT location, COUNT(*) as count 
       FROM products 
       WHERE status = 'active' AND location IS NOT NULL AND location != ''
       GROUP BY location 
       ORDER BY count DESC`
    );
    res.json({ locations: result.rows });
  } catch (error) {
    console.error('Get locations error:', error);
    res.status(500).json({ error: 'Failed to fetch locations' });
  }
});

// Get price ranges
router.get('/price-ranges', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        MIN(price_per_unit) as min_price,
        MAX(price_per_unit) as max_price,
        AVG(price_per_unit) as avg_price
       FROM products 
       WHERE status = 'active'`
    );
    res.json({ priceRanges: result.rows[0] });
  } catch (error) {
    console.error('Get price ranges error:', error);
    res.status(500).json({ error: 'Failed to fetch price ranges' });
  }
});

module.exports = router;