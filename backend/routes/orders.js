const express = require('express');
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Get buyer's orders
router.get('/buyer/my-orders', authenticate, authorize('buyer', 'admin'), async (req, res) => {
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
      `SELECT COUNT(*) FROM orders o ${whereClause}`,
      params
    );
    const totalCount = parseInt(countResult.rows[0].count);

    const result = await pool.query(
      `SELECT o.*, p.title as product_title, p.images as product_images,
              u.company_name as seller_company, u.email as seller_email
       FROM orders o
       JOIN products p ON o.product_id = p.id
       JOIN users u ON o.seller_id = u.id
       ${whereClause}
       ORDER BY o.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
      [...params, limit, offset]
    );

    res.json({
      orders: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    console.error('Get buyer orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Get seller's orders
router.get('/seller/my-orders', authenticate, authorize('seller', 'admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE o.seller_id = $1';
    const params = [req.user.id];
    let paramIndex = 2;

    if (status) {
      whereClause += ` AND o.status = $${paramIndex++}`;
      params.push(status);
    }

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM orders o ${whereClause}`,
      params
    );
    const totalCount = parseInt(countResult.rows[0].count);

    const result = await pool.query(
      `SELECT o.*, p.title as product_title, p.images as product_images,
              u.company_name as buyer_company, u.email as buyer_email
       FROM orders o
       JOIN products p ON o.product_id = p.id
       JOIN users u ON o.buyer_id = u.id
       ${whereClause}
       ORDER BY o.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
      [...params, limit, offset]
    );

    res.json({
      orders: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    console.error('Get seller orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Get single order
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT o.*, p.title as product_title, p.images as product_images, p.description as product_description,
              buyer.company_name as buyer_company, buyer.email as buyer_email, 
              buyer.first_name as buyer_first_name, buyer.last_name as buyer_last_name,
              buyer.phone as buyer_phone, buyer.address as buyer_address,
              seller.company_name as seller_company, seller.email as seller_email
       FROM orders o
       JOIN products p ON o.product_id = p.id
       JOIN users buyer ON o.buyer_id = buyer.id
       JOIN users seller ON o.seller_id = seller.id
       WHERE o.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = result.rows[0];

    // Check authorization
    if (order.buyer_id !== req.user.id && order.seller_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to view this order' });
    }

    res.json({ order });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// Update order status (both buyer and seller with different permissions)
router.put('/:id/status', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, tracking_number, shipping_method } = req.body;

    const orderResult = await pool.query(
      `SELECT o.*, p.seller_id FROM orders o JOIN products p ON o.product_id = p.id WHERE o.id = $1`,
      [id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orderResult.rows[0];
    const isBuyer = order.buyer_id === req.user.id;
    const isSeller = order.seller_id === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isBuyer && !isSeller && !isAdmin) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Define allowed status transitions
    const allowedTransitions = {
      buyer: ['cancelled'],
      seller: ['processing', 'shipped', 'delivered'],
      admin: ['pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'disputed', 'refunded']
    };

    const userRole = isAdmin ? 'admin' : (isSeller ? 'seller' : 'buyer');
    
    if (!allowedTransitions[userRole].includes(status)) {
      return res.status(403).json({ error: `Not authorized to set status to ${status}` });
    }

    // Additional validation for shipped status
    let updateFields = ['status = $1', 'updated_at = CURRENT_TIMESTAMP'];
    let values = [status];
    let paramIndex = 2;

    if (status === 'shipped') {
      if (!tracking_number) {
        return res.status(400).json({ error: 'Tracking number required for shipped status' });
      }
      updateFields.push(`tracking_number = $${paramIndex++}`);
      updateFields.push(`shipped_at = CURRENT_TIMESTAMP`);
      updateFields.push(`shipping_method = $${paramIndex++}`);
      values.push(tracking_number, shipping_method || 'Standard');
    }

    if (status === 'delivered') {
      updateFields.push(`delivered_at = CURRENT_TIMESTAMP`);
    }

    values.push(id);

    const result = await pool.query(
      `UPDATE orders SET ${updateFields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );

    res.json({ order: result.rows[0] });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// Update shipping address (buyer only, before shipped)
router.put('/:id/shipping', authenticate, authorize('buyer', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { shipping_address } = req.body;

    const orderResult = await pool.query(
      'SELECT buyer_id, status FROM orders WHERE id = $1',
      [id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orderResult.rows[0];

    if (order.buyer_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (['shipped', 'delivered', 'cancelled'].includes(order.status)) {
      return res.status(400).json({ error: 'Cannot update shipping address for this order status' });
    }

    const result = await pool.query(
      `UPDATE orders SET shipping_address = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`,
      [shipping_address, id]
    );

    res.json({ order: result.rows[0] });
  } catch (error) {
    console.error('Update shipping error:', error);
    res.status(500).json({ error: 'Failed to update shipping address' });
  }
});

// Get order statistics (for dashboard)
router.get('/stats/overview', authenticate, async (req, res) => {
  try {
    const isSeller = req.user.role === 'seller';
    const isBuyer = req.user.role === 'buyer';
    
    let query;
    let params;

    if (isSeller) {
      query = `
        SELECT 
          COUNT(*) FILTER (WHERE status IN ('pending_payment', 'paid', 'processing')) as active_orders,
          COUNT(*) FILTER (WHERE status = 'shipped') as shipped_orders,
          COUNT(*) FILTER (WHERE status = 'delivered') as completed_orders,
          COUNT(*) FILTER (WHERE status = 'cancelled') as cancelled_orders,
          COALESCE(SUM(total_amount) FILTER (WHERE status IN ('paid', 'processing', 'shipped', 'delivered')), 0) as total_revenue
        FROM orders WHERE seller_id = $1
      `;
      params = [req.user.id];
    } else if (isBuyer) {
      query = `
        SELECT 
          COUNT(*) FILTER (WHERE status IN ('pending_payment', 'paid', 'processing')) as active_orders,
          COUNT(*) FILTER (WHERE status = 'shipped') as shipped_orders,
          COUNT(*) FILTER (WHERE status = 'delivered') as completed_orders,
          COUNT(*) FILTER (WHERE status = 'cancelled') as cancelled_orders,
          COALESCE(SUM(total_amount) FILTER (WHERE status IN ('paid', 'processing', 'shipped', 'delivered')), 0) as total_spent
        FROM orders WHERE buyer_id = $1
      `;
      params = [req.user.id];
    } else {
      // Admin - get all stats
      query = `
        SELECT 
          COUNT(*) FILTER (WHERE status IN ('pending_payment', 'paid', 'processing')) as active_orders,
          COUNT(*) FILTER (WHERE status = 'shipped') as shipped_orders,
          COUNT(*) FILTER (WHERE status = 'delivered') as completed_orders,
          COUNT(*) FILTER (WHERE status = 'cancelled') as cancelled_orders,
          COALESCE(SUM(total_amount), 0) as total_revenue
        FROM orders
      `;
      params = [];
    }

    const result = await pool.query(query, params);
    res.json({ stats: result.rows[0] });
  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({ error: 'Failed to fetch order statistics' });
  }
});

module.exports = router;