const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { pool } = require('../config/database');

const router = express.Router();

/**
 * GET /api/state/:studyId
 * Get viewer state for a study
 */
router.get('/:studyId', authenticateToken, async (req, res) => {
  let connection;
  try {
    const { studyId } = req.params;
    const userId = req.user.id;

    connection = await pool.getConnection();

    const [states] = await connection.query(
      'SELECT state FROM viewer_states WHERE study_id = ? AND user_id = ?',
      [studyId, userId]
    );

    connection.release();

    if (states.length === 0) {
      return res.status(404).json({
        error: {
          message: 'State not found',
          status: 404,
        },
      });
    }

    res.json({
      state: states[0].state,
    });
  } catch (error) {
    if (connection) connection.release();
    console.error('Get state error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to retrieve state',
        status: 500,
      },
    });
  }
});

/**
 * POST /api/state/:studyId
 * Save viewer state for a study
 */
router.post('/:studyId', authenticateToken, async (req, res) => {
  let connection;
  try {
    const { studyId } = req.params;
    const { state } = req.body;
    const userId = req.user.id;

    if (!state) {
      return res.status(400).json({
        error: {
          message: 'State data is required',
          status: 400,
        },
      });
    }

    connection = await pool.getConnection();

    // Insert or update state
    await connection.query(
      `INSERT INTO viewer_states (study_id, user_id, state) 
       VALUES (?, ?, ?) 
       ON DUPLICATE KEY UPDATE state = ?, updated_at = CURRENT_TIMESTAMP`,
      [studyId, userId, JSON.stringify(state), JSON.stringify(state)]
    );

    connection.release();

    res.json({
      message: 'State saved successfully',
      studyId,
    });
  } catch (error) {
    if (connection) connection.release();
    console.error('Save state error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to save state',
        status: 500,
      },
    });
  }
});

/**
 * DELETE /api/state/:studyId
 * Delete viewer state for a study
 */
router.delete('/:studyId', authenticateToken, async (req, res) => {
  let connection;
  try {
    const { studyId } = req.params;
    const userId = req.user.id;

    connection = await pool.getConnection();

    const [result] = await connection.query(
      'DELETE FROM viewer_states WHERE study_id = ? AND user_id = ?',
      [studyId, userId]
    );

    connection.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({
        error: {
          message: 'State not found',
          status: 404,
        },
      });
    }

    res.json({
      message: 'State deleted successfully',
      studyId,
    });
  } catch (error) {
    if (connection) connection.release();
    console.error('Delete state error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to delete state',
        status: 500,
      },
    });
  }
});

module.exports = router;

