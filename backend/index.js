const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db.js');

const multer = require('multer');
const path = require('path');

const app = express();
const PORT = 8000;
const JWT_SECRET = process.env.JWT_SECRET || '8894';

// === Middleware ===
app.use(cors());
app.use(express.json());

// --- NEW MIDDLEWARE ---
// This makes your /public/uploads folder accessible to the browser
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));
// ----------------------

// === Auth Middleware ===
const authenticateToken = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No authentication token, access denied' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    console.error('Auth error:', error);
    res.status(401).json({ message: 'Token is not valid' });
  }
};
// --- NEW MULTER CONFIG ---
// This tells multer where to save the files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads/'); // Save to /public/uploads
  },
  filename: (req, file, cb) => {
    // Create a unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// === NEW UPLOAD ROUTE ===
/**
 * POST /api/upload
 * Uploads a single image file
 */
app.post('/api/upload', authenticateToken, upload.single('image'), (req, res) => {
  if (!req.file) {
    console.log("UPLOAD FAILED: no file");
    return res.status(400).json({ message: 'No file uploaded' });
  }
  res.json({ imageUrl: `/uploads/${req.file.filename}` });
});

// -------------------------


// === AUTHENTICATION ROUTES ===

/**
 * POST /api/auth/signup
 * Register a new user
 */
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check if user exists
    const [existingUsers] = await db.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const [result] = await db.execute(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword]
    );

    // Get the created user (removed "location" from select)
    const [users] = await db.execute(
      'SELECT id, name, email, rating, reviews, items_shared, items_borrowed, bio, created_at FROM users WHERE id = ?',
      [result.insertId]
    );

    const user = users[0];

    // Generate token
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({
      user: {
        id: user.id.toString(),
        name: user.name,
        email: user.email,
        rating: parseFloat(user.rating),
        reviews: user.reviews,
        itemsShared: user.items_shared,
        itemsBorrowed: user.items_borrowed,
        // "location" removed
        bio: user.bio || '',
        joinedDate: user.created_at.toISOString().split('T')[0]
      },
      token
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error during signup' });
  }
});

/**
 * POST /api/auth/login
 * Login user
 */
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find user
    const [users] = await db.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = users[0];

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Generate token
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });

    res.json({
      user: {
        id: user.id.toString(),
        name: user.name,
        email: user.email,
        rating: parseFloat(user.rating),
        reviews: user.reviews,
        itemsShared: user.items_shared,
        itemsBorrowed: user.items_borrowed,
        // "location" removed
        bio: user.bio || '',
        joinedDate: user.created_at.toISOString().split('T')[0]
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// === ITEMS ROUTES ===

/**
 * GET /api/items
 * Get all items
 */
app.get('/api/items', authenticateToken, async (req, res) => {
  try {
    const [items] = await db.execute(
      'SELECT * FROM items ORDER BY created_at DESC'
    );

    const formattedItems = items.map(item => ({
      id: item.id.toString(),
      name: item.name,
      description: item.description || '',
      category: item.category,
      condition: item.condition,
      status: item.status,
      ownerId: item.owner_id.toString(),
      ownerEmail: item.owner_email,
      ownerName: item.owner_name,
      ownerRating: parseFloat(item.owner_rating),
      ownerRatingCount: item.owner_rating_count,
      // "location" removed
      image: item.image,
      createdAt: item.created_at.toISOString(),
      borrowedBy: item.borrowed_by?.toString(),
      borrowedAt: item.borrowed_at?.toISOString(),
      returnBy: item.return_by?.toISOString()
    }));

    res.json(formattedItems);
  } catch (error) {
    console.error('Get items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * GET /api/items/user/:userId
 * Get items by user
 */
app.get('/api/items/user/:userId', authenticateToken, async (req, res) => {
  try {
    const [items] = await db.execute(
      'SELECT * FROM items WHERE owner_id = ? ORDER BY created_at DESC',
      [req.params.userId]
    );

    const formattedItems = items.map(item => ({
      id: item.id.toString(),
      name: item.name,
      description: item.description || '',
      category: item.category,
      condition: item.condition,
      status: item.status,
      ownerId: item.owner_id.toString(),
      ownerEmail: item.owner_email,
      ownerName: item.owner_name,
      ownerRating: parseFloat(item.owner_rating),
      ownerRatingCount: item.owner_rating_count,
      // "location" removed
      image: item.image,
      createdAt: item.created_at.toISOString()
    }));

    res.json(formattedItems);
  } catch (error) {
    console.error('Get user items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * GET /api/items/:itemId
 * Get single item
 */
app.get('/api/items/:itemId', authenticateToken, async (req, res) => {
  try {
    const [items] = await db.execute(
      'SELECT * FROM items WHERE id = ?',
      [req.params.itemId]
    );

    if (items.length === 0) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const item = items[0];

    res.json({
      id: item.id.toString(),
      name: item.name,
      description: item.description || '',
      category: item.category,
      condition: item.condition,
      status: item.status,
      ownerId: item.owner_id.toString(),
      ownerEmail: item.owner_email,
      ownerName: item.owner_name,
      ownerRating: parseFloat(item.owner_rating),
      ownerRatingCount: item.owner_rating_count,
      // "location" removed
      image: item.image,
      createdAt: item.created_at.toISOString()
    });
  } catch (error) {
    console.error('Get item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * POST /api/items
 * Create new item
 */

app.post('/api/items', authenticateToken, async (req, res) => {
  try {
    // "location" is removed
    const { name, description, category, condition, image } = req.body;

    if (!name || !category || !condition) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Get owner info
    // ✅ FIX #1: Comma after "reviews" is GONE
    const [owners] = await db.execute(
      'SELECT name, email, rating, reviews FROM users WHERE id = ?',
      [req.userId]
    );

    if (owners.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const owner = owners[0];

    // Create item
    // ✅ FIX #2: Query now has 10 columns and 10 VALUES (?)
    const [result] = await db.execute(
      `INSERT INTO items (name, description, category, \`condition\`, owner_id, owner_email, owner_name, 
       owner_rating, owner_rating_count, image) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, // <-- 10 values
      [
        name,
        description || '',
        category,
        condition,
        req.userId,
        owner.email,
        owner.name,
        // ✅ FIX #3: Handles new users where rating/reviews are NULL
        owner.rating || 0,
        owner.reviews || 0,
        image || 'bg-primary/10'
      ]
    );

    // Update user's items_shared count
    await db.execute(
      'UPDATE users SET items_shared = items_shared + 1 WHERE id = ?',
      [req.userId]
    );

    // Get the created item
    const [items] = await db.execute(
      'SELECT * FROM items WHERE id = ?',
      [result.insertId]
    );

    const item = items[0];

    res.status(201).json({
      id: item.id.toString(),
      name: item.name,
      description: item.description || '',
      category: item.category,
      condition: item.condition,
      status: item.status,
      ownerId: item.owner_id.toString(),
      ownerEmail: item.owner_email,
      ownerName: item.owner_name,
      ownerRating: parseFloat(item.owner_rating),
      ownerRatingCount: item.owner_rating_count,
      image: item.image,
      createdAt: item.created_at.toISOString(),
    });
  } catch (error) {
    // This will now show the new error if there is one
    console.error('Create item error:', error); 
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * PUT /api/items/:itemId
 * Update item
 */
app.put('/api/items/:itemId', authenticateToken, async (req, res) => {
  try {
    // Check if item exists and user owns it
    const [items] = await db.execute(
      'SELECT owner_id FROM items WHERE id = ?',
      [req.params.itemId]
    );

    if (items.length === 0) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (items[0].owner_id !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this item' });
    }

    const { name, description, category, condition } = req.body;

    await db.execute(
      'UPDATE items SET name = ?, description = ?, category = ?, `condition` = ? WHERE id = ?',
      [name, description, category, condition, req.params.itemId]
    );

    // Get updated item
    const [updatedItems] = await db.execute(
      'SELECT * FROM items WHERE id = ?',
      [req.params.itemId]
    );

    const item = updatedItems[0];

    res.json({
      id: item.id.toString(),
      name: item.name,
      description: item.description || '',
      category: item.category,
      condition: item.condition,
      status: item.status,
      ownerId: item.owner_id.toString(),
      ownerEmail: item.owner_email,
      ownerName: item.owner_name,
      ownerRating: parseFloat(item.owner_rating),
      ownerRatingCount: item.owner_rating_count,
      // "location" removed
      image: item.image,
      createdAt: item.created_at.toISOString()
    });
  } catch (error) {
    console.error('Update item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * DELETE /api/items/:itemId
 * Delete item
 */
app.delete('/api/items/:itemId', authenticateToken, async (req, res) => {
  try {
    // Check if item exists and user owns it
    const [items] = await db.execute(
      'SELECT owner_id FROM items WHERE id = ?',
      [req.params.itemId]
    );

    if (items.length === 0) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (items[0].owner_id !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }

    await db.execute('DELETE FROM items WHERE id = ?', [req.params.itemId]);

    // Update user's items_shared count
    await db.execute(
      'UPDATE users SET items_shared = GREATEST(items_shared - 1, 0) WHERE id = ?',
      [req.userId]
    );

    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    console.error('Delete item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * PATCH /api/items/:itemId/toggle-status
 * Toggle item status
 */
app.patch('/api/items/:itemId/toggle-status', authenticateToken, async (req, res) => {
  try {
    // Check if item exists and user owns it
    const [items] = await db.execute(
      'SELECT * FROM items WHERE id = ?',
      [req.params.itemId]
    );

    if (items.length === 0) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (items[0].owner_id !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this item' });
    }

    const newStatus = items[0].status === 'available' ? 'borrowed' : 'available';

    await db.execute(
      'UPDATE items SET status = ? WHERE id = ?',
      [newStatus, req.params.itemId]
    );

    // Get updated item
    const [updatedItems] = await db.execute(
      'SELECT * FROM items WHERE id = ?',
      [req.params.itemId]
    );

    const item = updatedItems[0];

    res.json({
      id: item.id.toString(),
      name: item.name,
      description: item.description || '',
      category: item.category,
      condition: item.condition,
      status: item.status,
      ownerId: item.owner_id.toString(),
      ownerEmail: item.owner_email,
      ownerName: item.owner_name,
      ownerRating: parseFloat(item.owner_rating),
      ownerRatingCount: item.owner_rating_count,
      // "location" removed
      image: item.image,
      createdAt: item.created_at.toISOString()
    });
  } catch (error) {
    console.error('Toggle status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * GET /api/items/search
 * Search items
 */
app.get('/api/items/search', authenticateToken, async (req, res) => {
  try {
    const { q, category } = req.query;

    let sql = 'SELECT * FROM items WHERE 1=1';
    const params = [];

    if (q) {
      sql += ' AND (name LIKE ? OR description LIKE ?)';
      params.push(`%${q}%`, `%${q}%`);
    }

    if (category && category !== 'all') {
      sql += ' AND category = ?';
      params.push(category);
    }

    sql += ' ORDER BY created_at DESC';

    const [items] = await db.execute(sql, params);

    const formattedItems = items.map(item => ({
      id: item.id.toString(),
      name: item.name,
      description: item.description || '',
      category: item.category,
      condition: item.condition,
      status: item.status,
      ownerId: item.owner_id.toString(),
      ownerEmail: item.owner_email,
      ownerName: item.owner_name,
      ownerRating: parseFloat(item.owner_rating),
      ownerRatingCount: item.owner_rating_count,
      // "location" removed
      image: item.image,
      createdAt: item.created_at.toISOString()
    }));

    res.json(formattedItems);
  } catch (error) {
    console.error('Search items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// === REQUESTS ROUTES ===
// (All request routes were correct and did not reference "location")

/**
 * GET /api/requests
 * Get all requests
 */
app.get('/api/requests', authenticateToken, async (req, res) => {
  try {
    const [requests] = await db.execute(
      'SELECT * FROM requests ORDER BY created_at DESC'
    );

    const formattedRequests = requests.map(req_data => ({ // Renamed to avoid conflicts
      id: req_data.id.toString(),
      itemId: req_data.item_id.toString(),
      itemName: req_data.item_name,
      requesterId: req_data.requester_id.toString(),
      requesterName: req_data.requester_name,
      requesterEmail: req_data.requester_email,
      ownerId: req_data.owner_id.toString(),
      ownerName: req_data.owner_name,
      ownerEmail: req_data.owner_email,
      status: req_data.status,
      rating: req_data.rating,
      createdAt: req_data.created_at.toISOString(),
      approvedAt: req_data.approved_at?.toISOString(),
      completedAt: req_data.completed_at?.toISOString()
    }));

    res.json(formattedRequests);
  } catch (error) {
    console.error('Get requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * GET /api/requests/owner/:ownerId
 * Get requests by owner (incoming)
 */
app.get('/api/requests/owner/:ownerId', authenticateToken, async (req, res) => {
  try {
    const [requests] = await db.execute(
      'SELECT * FROM requests WHERE owner_id = ? ORDER BY created_at DESC',
      [req.params.ownerId]
    );

    const formattedRequests = requests.map(req_data => ({ // Renamed to avoid conflicts
      id: req_data.id.toString(),
      itemId: req_data.item_id.toString(),
      itemName: req_data.item_name,
      requesterId: req_data.requester_id.toString(),
      requesterName: req_data.requester_name,
      requesterEmail: req_data.requester_email,
      ownerId: req_data.owner_id.toString(),
      ownerName: req_data.owner_name,
      ownerEmail: req_data.owner_email,
      status: req_data.status,
      rating: req_data.rating,
      createdAt: req_data.created_at.toISOString(),
      approvedAt: req_data.approved_at?.toISOString(),
      completedAt: req_data.completed_at?.toISOString()
    }));

    res.json(formattedRequests);
  } catch (error) {
    console.error('Get owner requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * GET /api/requests/requester/:requesterId
 * Get requests by requester (outgoing)
 */
app.get('/api/requests/requester/:requesterId', authenticateToken, async (req, res) => {
  try {
    const [requests] = await db.execute(
      'SELECT * FROM requests WHERE requester_id = ? ORDER BY created_at DESC',
      [req.params.requesterId]
    );

    const formattedRequests = requests.map(req_data => ({ // Renamed to avoid conflicts
      id: req_data.id.toString(),
      itemId: req_data.item_id.toString(),
      itemName: req_data.item_name,
      requesterId: req_data.requester_id.toString(),
      requesterName: req_data.requester_name,
      requesterEmail: req_data.requester_email,
      ownerId: req_data.owner_id.toString(),
      ownerName: req_data.owner_name,
      ownerEmail: req_data.owner_email,
      status: req_data.status,
      rating: req_data.rating,
      createdAt: req_data.created_at.toISOString(),
      approvedAt: req_data.approved_at?.toISOString(),
      completedAt: req_data.completed_at?.toISOString()
    }));

    res.json(formattedRequests);
  } catch (error) { // <-- Corrected typo from your code
    console.error('Get requester requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * GET /api/requests/:requestId
 * Get single request
 */
app.get('/api/requests/:requestId', authenticateToken, async (req, res) => {
  try {
    const [requests] = await db.execute(
      'SELECT * FROM requests WHERE id = ?',
      [req.params.requestId]
    );

    if (requests.length === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Check if user is owner or requester
    if (requests[0].owner_id !== req.userId && requests[0].requester_id !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to view this request' });
    }

    const req_data = requests[0]; // This is now safely inside the route

    res.json({
      id: req_data.id.toString(),
      itemId: req_data.item_id.toString(),
      itemName: req_data.item_name,
      requesterId: req_data.requester_id.toString(),
      requesterName: req_data.requester_name,
      requesterEmail: req_data.requester_email,
      ownerId: req_data.owner_id.toString(),
      ownerName: req_data.owner_name,
      ownerEmail: req_data.owner_email,
      status: req_data.status,
      rating: req_data.rating,
      createdAt: req_data.created_at.toISOString(),
      approvedAt: req_data.approved_at?.toISOString(),
      completedAt: req_data.completed_at?.toISOString()
    });

  } catch (error) {
    console.error('Get single request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * GET /api/requests/owner/:ownerId/pending-count
 * Get pending requests count
 */
app.get('/api/requests/owner/:ownerId/pending-count', authenticateToken, async (req, res) => {
  try {
    const [result] = await db.execute(
      'SELECT COUNT(*) as count FROM requests WHERE owner_id = ? AND status = ?',
      [req.params.ownerId, 'pending']
    );

    res.json({ count: result[0].count });
  } catch (error) {
    console.error('Get pending count error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * POST /api/requests
 * Create new request
 */
/**
 * POST /api/requests
 * Create new request (with duplicate check)
 */
app.post('/api/requests', authenticateToken, async (req, res) => {
  try {
    const {
      itemId,
      itemName,
      requesterId,
      requesterName,
      requesterEmail,
      ownerId,
      ownerName,
      ownerEmail,
      rating
    } = req.body;

    if (!itemId || !itemName || !requesterId || !ownerId) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // ✅ Check if this user already requested this item
    const [existingRequests] = await db.execute(
      'SELECT id FROM requests WHERE item_id = ? AND requester_id = ?',
      [itemId, requesterId]
    );

    if (existingRequests.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'You have already requested this item.' 
      });
    }

    // Check if item exists and is available
    const [items] = await db.execute(
      'SELECT status FROM items WHERE id = ?',
      [itemId]
    );

    if (items.length === 0) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (items[0].status !== 'available') {
      return res.status(400).json({ message: 'Item is not available' });
    }

    // ✅ Create new request
    const [result] = await db.execute(
      `INSERT INTO requests (item_id, item_name, requester_id, requester_name, 
       requester_email, owner_id, owner_name, owner_email, rating) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [itemId, itemName, requesterId, requesterName, requesterEmail, ownerId, ownerName, ownerEmail, rating || 0]
    );

    // Get created request
    const [requests] = await db.execute(
      'SELECT * FROM requests WHERE id = ?',
      [result.insertId]
    );

    const request = requests[0];

    res.status(201).json({
      success: true,
      request: {
        id: request.id.toString(),
        itemId: request.item_id.toString(),
        itemName: request.item_name,
        requesterId: request.requester_id.toString(),
        requesterName: request.requester_name,
        requesterEmail: request.requester_email,
        ownerId: request.owner_id.toString(),
        ownerName: request.owner_name,
        ownerEmail: request.owner_email,
        status: request.status,
        rating: request.rating,
        createdAt: request.created_at.toISOString()
      }
    });
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});


/**
 * PATCH /api/requests/:requestId/approve
 * Approve request
 */
app.patch('/api/requests/:requestId/approve', authenticateToken, async (req, res) => {
  try {
    const [requests] = await db.execute(
      'SELECT * FROM requests WHERE id = ?',
      [req.params.requestId]
    );

    if (requests.length === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (requests[0].owner_id !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to approve this request' });
    }

    // Update request status
    await db.execute(
      'UPDATE requests SET status = ?, approved_at = NOW() WHERE id = ?',
      ['approved', req.params.requestId]
    );

    // Update item status
    await db.execute(
      'UPDATE items SET status = ?, borrowed_by = ?, borrowed_at = NOW() WHERE id = ?',
      ['borrowed', requests[0].requester_id, requests[0].item_id]
    );

    // Get updated request
    const [updatedRequests] = await db.execute(
      'SELECT * FROM requests WHERE id = ?',
      [req.params.requestId]
    );

    const request = updatedRequests[0];

    res.json({
      id: request.id.toString(),
      itemId: request.item_id.toString(),
      itemName: request.item_name,
      requesterId: request.requester_id.toString(),
      requesterName: request.requester_name,
      requesterEmail: request.requester_email,
      ownerId: request.owner_id.toString(),
      ownerName: request.owner_name,
      ownerEmail: request.owner_email,
      status: request.status,
      rating: request.rating,
      createdAt: request.created_at.toISOString(),
      approvedAt: request.approved_at?.toISOString()
    });
  } catch (error) {
    console.error('Approve request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * PATCH /api/requests/:requestId/complete
 * Complete request
 */
app.patch('/api/requests/:requestId/complete', authenticateToken, async (req, res) => {
  try {
    const [requests] = await db.execute(
      'SELECT * FROM requests WHERE id = ?',
      [req.params.requestId]
    );

    if (requests.length === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Update request status
    await db.execute(
      'UPDATE requests SET status = ?, completed_at = NOW() WHERE id = ?',
      ['completed', req.params.requestId]
    );

    // Update item status back to available
    await db.execute(
      'UPDATE items SET status = ?, borrowed_by = NULL, borrowed_at = NULL WHERE id = ?',
      ['available', requests[0].item_id]
    );

    // Get updated request
    const [updatedRequests] = await db.execute(
      'SELECT * FROM requests WHERE id = ?',
      [req.params.requestId]
    );

    const request = updatedRequests[0];

    res.json({
      id: request.id.toString(),
      itemId: request.item_id.toString(),
      itemName: request.item_name,
      requesterId: request.requester_id.toString(),
      requesterName: request.requester_name,
      requesterEmail: request.requester_email,
      ownerId: request.owner_id.toString(),
      ownerName: request.owner_name,
      ownerEmail: request.owner_email,
      status: request.status,
      rating: request.rating,
      createdAt: request.created_at.toISOString(),
      completedAt: request.completed_at?.toISOString()
    });
  } catch (error) {
    console.error('Complete request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// === Health Check ===
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// === Start Server ===
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📍 API available at http://localhost:${PORT}/api`);
});
/**
 * DELETE /api/requests/:requestId
 * Delete request
 */
app.delete('/api/requests/:requestId', authenticateToken, async (req, res) => {
  try {
    const [requests] = await db.execute(
      'SELECT owner_id, requester_id FROM requests WHERE id = ?',
      [req.params.requestId]
    );

    if (requests.length === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Check if user is owner or requester
    if (requests[0].owner_id !== req.userId && requests[0].requester_id !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this request' });
    }

    await db.execute('DELETE FROM requests WHERE id = ?', [req.params.requestId]);

    res.json({ message: 'Request deleted successfully' });
  }  catch (error) {
    console.error('Delete request error:', error);
    res.status(500).json({ message: 'Server error' }); // <-- Corrected line
  }
});

/**
 * DELETE /api/requests/:requestId
 * Delete request
 */

app.delete('/api/requests/:requestId', authenticateToken, async (req, res) => {
  try {
    const [requests] = await db.execute(
      'SELECT owner_id, requester_id FROM requests WHERE id = ?',
      [req.params.requestId]
    );

    if (requests.length === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Check if user is owner or requester
    if (requests[0].owner_id !== req.userId && requests[0].requester_id !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this request' });
    }

    await db.execute('DELETE FROM requests WHERE id = ?', [req.params.requestId]);

    res.json({ message: 'Request deleted successfully' });
  } catch (error) {
    console.error('Delete request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});