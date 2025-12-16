const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'dental_viewer',
  waitForConnections: true,
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
};

// Add SSL if configured
if (process.env.DB_SSL === 'true') {
  dbConfig.ssl = {
    rejectUnauthorized: false, // Set to true in production with proper certificates
  };
}

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test connection
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('MySQL Database connected successfully');
    console.log(`   Host: ${dbConfig.host}`);
    console.log(`   Database: ${dbConfig.database}`);
    connection.release();
    return true;
  } catch (error) {
    console.error('MySQL Database connection failed:', error.message);
    return false;
  }
};

// Initialize database tables
const initializeTables = async () => {
  try {
    const connection = await pool.getConnection();

    // Create users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'dentist',
        practice VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Create viewer_states table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS viewer_states (
        id INT AUTO_INCREMENT PRIMARY KEY,
        study_id VARCHAR(255) NOT NULL,
        user_id INT NOT NULL,
        state JSON NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_study_user (study_id, user_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_study_id (study_id),
        INDEX idx_user_id (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Create measurements table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS measurements (
        id INT AUTO_INCREMENT PRIMARY KEY,
        study_id VARCHAR(255) NOT NULL,
        user_id INT NOT NULL,
        measurement_type VARCHAR(100) NOT NULL,
        value DECIMAL(10, 2),
        unit VARCHAR(20),
        tooth_number VARCHAR(10),
        data JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_study_id (study_id),
        INDEX idx_user_id (user_id),
        INDEX idx_measurement_type (measurement_type)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    console.log(' Database tables initialized successfully');

    // Insert demo users if they don't exist
    const bcrypt = require('bcryptjs');
    
    const demoUsers = [
      {
        email: 'demo@dental.com',
        password: await bcrypt.hash('demo123', 10),
        name: 'Dr. Demo User',
        role: 'dentist',
        practice: 'Demo Dental Practice',
      },
      {
        email: 'admin@dental.com',
        password: await bcrypt.hash('admin123', 10),
        name: 'Admin User',
        role: 'admin',
        practice: 'Demo Dental Practice',
      },
    ];

    for (const user of demoUsers) {
      try {
        await connection.query(
          'INSERT IGNORE INTO users (email, password, name, role, practice) VALUES (?, ?, ?, ?, ?)',
          [user.email, user.password, user.name, user.role, user.practice]
        );
      } catch (err) {
        // Ignore duplicate entry errors
        if (err.code !== 'ER_DUP_ENTRY') {
          console.error(`Error inserting demo user ${user.email}:`, err.message);
        }
      }
    }

    console.log(' Demo users initialized');

    connection.release();
  } catch (error) {
    console.error('Error initializing database tables:', error.message);
    throw error;
  }
};

module.exports = {
  pool,
  testConnection,
  initializeTables,
};

