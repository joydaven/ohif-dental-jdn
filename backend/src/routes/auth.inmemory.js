const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key-change-in-production';
const SESSION_TIMEOUT = process.env.SESSION_TIMEOUT || '24h';

// In-memory user storage (replace with database in production)
const users = new Map();

// Demo users for testing
users.set('demo@dental.com', {
  id: '1',
  email: 'demo@dental.com',
  password: bcrypt.hashSync('demo123', 10),
  name: 'Dr. Demo User',
  role: 'dentist',
  practice: 'Demo Dental Practice',
  createdAt: new Date().toISOString(),
});

users.set('admin@dental.com', {
  id: '2',
  email: 'admin@dental.com',
  password: bcrypt.hashSync('admin123', 10),
  name: 'Admin User',
  role: 'admin',
  practice: 'Demo Dental Practice',
  createdAt: new Date().toISOString(),
});

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, practice } = req.body;

    // Validation
    if (!email || !password || !name) {
      return res.status(400).json({
        error: {
          message: 'Email, password, and name are required',
          status: 400,
        },
      });
    }

    // Check if user already exists
    if (users.has(email)) {
      return res.status(409).json({
        error: {
          message: 'User already exists',
          status: 409,
        },
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = {
      id: Date.now().toString(),
      email,
      password: hashedPassword,
      name,
      role: 'dentist',
      practice: practice || 'Dental Practice',
      createdAt: new Date().toISOString(),
    };

    users.set(email, user);

    // Generate token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: SESSION_TIMEOUT }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        practice: user.practice,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: {
        message: 'Registration failed',
        status: 500,
      },
    });
  }
});

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        error: {
          message: 'Email and password are required',
          status: 400,
        },
      });
    }

    // Find user
    const user = users.get(email);
    if (!user) {
      return res.status(401).json({
        error: {
          message: 'Invalid credentials',
          status: 401,
        },
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        error: {
          message: 'Invalid credentials',
          status: 401,
        },
      });
    }

    // Generate token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: SESSION_TIMEOUT }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        practice: user.practice,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: {
        message: 'Login failed',
        status: 500,
      },
    });
  }
});

/**
 * GET /api/auth/me
 * Get current user info
 */
router.get('/me', authenticateToken, (req, res) => {
  const user = users.get(req.user.email);
  
  if (!user) {
    return res.status(404).json({
      error: {
        message: 'User not found',
        status: 404,
      },
    });
  }

  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      practice: user.practice,
    },
  });
});

/**
 * POST /api/auth/logout
 * Logout user (client-side token removal)
 */
router.post('/logout', authenticateToken, (req, res) => {
  res.json({
    message: 'Logout successful',
  });
});

module.exports = router;

