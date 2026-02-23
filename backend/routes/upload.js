const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Upload product images
router.post('/images', authenticate, authorize('seller', 'admin'), upload.array('images', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const imageUrls = req.files.map(file => `/uploads/${file.filename}`);
    res.json({ images: imageUrls });
  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({ error: 'Failed to upload images' });
  }
});

// Bulk upload products via CSV/Excel
router.post('/products', authenticate, authorize('seller', 'admin'), upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const fileExt = path.extname(req.file.originalname).toLowerCase();
    
    let products = [];

    if (fileExt === '.csv') {
      // Parse CSV
      products = await parseCSV(filePath);
    } else if (fileExt === '.xlsx' || fileExt === '.xls') {
      // Parse Excel
      products = parseExcel(filePath);
    } else {
      fs.unlinkSync(filePath);
      return res.status(400).json({ error: 'Invalid file format. Use CSV or Excel.' });
    }

    // Clean up uploaded file
    fs.unlinkSync(filePath);

    // Validate products
    const validatedProducts = [];
    const errors = [];

    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      const rowNum = i + 2; // +2 for header row and 0-indexing

      // Required fields
      if (!product.title) {
        errors.push({ row: rowNum, error: 'Title is required' });
        continue;
      }
      if (!product.category) {
        errors.push({ row: rowNum, error: 'Category is required' });
        continue;
      }
      if (!product.condition) {
        errors.push({ row: rowNum, error: 'Condition is required' });
        continue;
      }
      if (product.quantity === undefined || product.quantity === null) {
        errors.push({ row: rowNum, error: 'Quantity is required' });
        continue;
      }
      if (product.price_per_unit === undefined || product.price_per_unit === null) {
        errors.push({ row: rowNum, error: 'Price per unit is required' });
        continue;
      }

      // Validate condition
      const validConditions = ['new', 'like_new', 'good', 'fair', 'salvage'];
      if (!validConditions.includes(product.condition.toLowerCase())) {
        errors.push({ row: rowNum, error: `Invalid condition. Must be one of: ${validConditions.join(', ')}` });
        continue;
      }

      // Parse numeric fields
      const quantity = parseInt(product.quantity);
      const price = parseFloat(product.price_per_unit);

      if (isNaN(quantity) || quantity < 0) {
        errors.push({ row: rowNum, error: 'Quantity must be a positive number' });
        continue;
      }
      if (isNaN(price) || price < 0) {
        errors.push({ row: rowNum, error: 'Price must be a positive number' });
        continue;
      }

      validatedProducts.push({
        seller_id: req.user.id,
        title: product.title.trim(),
        description: product.description || '',
        category: product.category.trim(),
        condition: product.condition.toLowerCase(),
        quantity: quantity,
        price_per_unit: price,
        location: product.location || '',
        images: product.images ? product.images.split(',').map(i => i.trim()) : [],
        min_order_quantity: parseInt(product.min_order_quantity) || 1,
        bulk_discount_threshold: product.bulk_discount_threshold ? parseInt(product.bulk_discount_threshold) : null,
        bulk_discount_percentage: product.bulk_discount_percentage ? parseFloat(product.bulk_discount_percentage) : null
      });
    }

    if (validatedProducts.length === 0) {
      return res.status(400).json({ 
        error: 'No valid products found in file',
        errors 
      });
    }

    // Insert products
    const insertedProducts = [];
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      for (const product of validatedProducts) {
        const result = await client.query(
          `INSERT INTO products (seller_id, title, description, category, condition, quantity, price_per_unit, location, images, min_order_quantity, bulk_discount_threshold, bulk_discount_percentage)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
           RETURNING *`,
          [product.seller_id, product.title, product.description, product.category, product.condition, 
           product.quantity, product.price_per_unit, product.location, product.images, 
           product.min_order_quantity, product.bulk_discount_threshold, product.bulk_discount_percentage]
        );
        insertedProducts.push(result.rows[0]);
      }

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    res.json({
      message: `Successfully uploaded ${insertedProducts.length} products`,
      products: insertedProducts,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    console.error('Bulk upload error:', error);
    res.status(500).json({ error: 'Failed to process upload' });
  }
});

// Parse CSV file
function parseCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (err) => reject(err));
  });
}

// Parse Excel file
function parseExcel(filePath) {
  const workbook = xlsx.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  return xlsx.utils.sheet_to_json(worksheet);
}

// Get upload template
router.get('/template', authenticate, authorize('seller', 'admin'), (req, res) => {
  const template = `title,description,category,condition,quantity,price_per_unit,location,images,min_order_quantity,bulk_discount_threshold,bulk_discount_percentage
"iPhone 14 Pro Max 256GB","Brand new sealed iPhones, wholesale lot","Electronics","new",50,899.99,"Los Angeles, CA","https://example.com/img1.jpg,https://example.com/img2.jpg",5,20,10
"Dell Latitude Laptops","Refurbished business laptops, Grade A","Electronics","like_new",25,349.99,"Austin, TX",,1,10,5
"Office Chairs - Ergonomic","Used office furniture, good condition","Furniture","good",100,75.00,"Chicago, IL",,10,50,15`;

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=product_upload_template.csv');
  res.send(template);
});

module.exports = router;