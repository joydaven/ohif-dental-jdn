const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { authenticateToken } = require('../middleware/auth');
const { pool } = require('../config/database');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key-change-in-production';
const SESSION_TIMEOUT = process.env.SESSION_TIMEOUT || '24h';

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', async (req, res) => {
  let connection;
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

    connection = await pool.getConnection();

    // Check if user already exists
    const [existingUsers] = await connection.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      connection.release();
      return res.status(409).json({
        error: {
          message: 'User already exists',
          status: 409,
        },
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await connection.query(
      'INSERT INTO users (email, password, name, role, practice) VALUES (?, ?, ?, ?, ?)',
      [email, hashedPassword, name, 'dentist', practice || 'Dental Practice']
    );

    const userId = result.insertId;

    // Get the created user
    const [users] = await connection.query(
      'SELECT id, email, name, role, practice FROM users WHERE id = ?',
      [userId]
    );

    const user = users[0];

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

    connection.release();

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
    if (connection) connection.release();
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
  let connection;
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

    connection = await pool.getConnection();

    // Find user
    const [users] = await connection.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      connection.release();
      return res.status(401).json({
        error: {
          message: 'Invalid credentials',
          status: 401,
        },
      });
    }

    const user = users[0];

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      connection.release();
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

    connection.release();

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
    if (connection) connection.release();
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
router.get('/me', authenticateToken, async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();

    const [users] = await connection.query(
      'SELECT id, email, name, role, practice FROM users WHERE email = ?',
      [req.user.email]
    );

    connection.release();

    if (users.length === 0) {
      return res.status(404).json({
        error: {
          message: 'User not found',
          status: 404,
        },
      });
    }

    const user = users[0];

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        practice: user.practice,
      },
    });
  } catch (error) {
    if (connection) connection.release();
    console.error('Get user error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to get user info',
        status: 500,
      },
    });
  }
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

