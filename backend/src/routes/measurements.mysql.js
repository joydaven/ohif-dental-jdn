const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { pool } = require('../config/database');

const router = express.Router();

/**
 * GET /api/measurements/:studyId
 * Get all measurements for a study
 */
router.get('/:studyId', authenticateToken, async (req, res) => {
  let connection;
  try {
    const { studyId } = req.params;
    const userId = req.user.id;

    connection = await pool.getConnection();

    const [measurements] = await connection.query(
      `SELECT id, study_id as studyId, measurement_type as type, value, unit, 
              tooth_number as toothNumber, data, created_at as createdAt, updated_at as updatedAt
       FROM measurements 
       WHERE study_id = ? AND user_id = ?
       ORDER BY created_at DESC`,
      [studyId, userId]
    );

    connection.release();

    // Parse JSON data field
    const parsedMeasurements = measurements.map(m => ({
      ...m,
      data: typeof m.data === 'string' ? JSON.parse(m.data) : m.data,
    }));

    res.json({
      measurements: parsedMeasurements,
      count: parsedMeasurements.length,
    });
  } catch (error) {
    if (connection) connection.release();
    console.error('Get measurements error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to retrieve measurements',
        status: 500,
      },
    });
  }
});

/**
 * POST /api/measurements/:studyId
 * Create a new measurement
 */
router.post('/:studyId', authenticateToken, async (req, res) => {
  let connection;
  try {
    const { studyId } = req.params;
    const { type, value, unit, toothNumber, data } = req.body;
    const userId = req.user.id;

    if (!type) {
      return res.status(400).json({
        error: {
          message: 'Measurement type is required',
          status: 400,
        },
      });
    }

    connection = await pool.getConnection();

    const [result] = await connection.query(
      `INSERT INTO measurements (study_id, user_id, measurement_type, value, unit, tooth_number, data) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [studyId, userId, type, value || null, unit || null, toothNumber || null, JSON.stringify(data || {})]
    );

    const measurementId = result.insertId;

    // Get the created measurement
    const [measurements] = await connection.query(
      `SELECT id, study_id as studyId, measurement_type as type, value, unit, 
              tooth_number as toothNumber, data, created_at as createdAt, updated_at as updatedAt
       FROM measurements 
       WHERE id = ?`,
      [measurementId]
    );

    connection.release();

    const measurement = measurements[0];
    measurement.data = typeof measurement.data === 'string' ? JSON.parse(measurement.data) : measurement.data;

    res.status(201).json({
      message: 'Measurement created successfully',
      measurement,
    });
  } catch (error) {
    if (connection) connection.release();
    console.error('Create measurement error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to create measurement',
        status: 500,
      },
    });
  }
});

/**
 * PUT /api/measurements/:studyId/:id
 * Update a measurement
 */
router.put('/:studyId/:id', authenticateToken, async (req, res) => {
  let connection;
  try {
    const { studyId, id } = req.params;
    const { type, value, unit, toothNumber, data } = req.body;
    const userId = req.user.id;

    connection = await pool.getConnection();

    // Check if measurement exists and belongs to user
    const [existing] = await connection.query(
      'SELECT id FROM measurements WHERE id = ? AND study_id = ? AND user_id = ?',
      [id, studyId, userId]
    );

    if (existing.length === 0) {
      connection.release();
      return res.status(404).json({
        error: {
          message: 'Measurement not found',
          status: 404,
        },
      });
    }

    // Update measurement
    await connection.query(
      `UPDATE measurements 
       SET measurement_type = COALESCE(?, measurement_type),
           value = COALESCE(?, value),
           unit = COALESCE(?, unit),
           tooth_number = COALESCE(?, tooth_number),
           data = COALESCE(?, data),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [type, value, unit, toothNumber, data ? JSON.stringify(data) : null, id]
    );

    // Get updated measurement
    const [measurements] = await connection.query(
      `SELECT id, study_id as studyId, measurement_type as type, value, unit, 
              tooth_number as toothNumber, data, created_at as createdAt, updated_at as updatedAt
       FROM measurements 
       WHERE id = ?`,
      [id]
    );

    connection.release();

    const measurement = measurements[0];
    measurement.data = typeof measurement.data === 'string' ? JSON.parse(measurement.data) : measurement.data;

    res.json({
      message: 'Measurement updated successfully',
      measurement,
    });
  } catch (error) {
    if (connection) connection.release();
    console.error('Update measurement error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to update measurement',
        status: 500,
      },
    });
  }
});

/**
 * DELETE /api/measurements/:studyId/:id
 * Delete a measurement
 */
router.delete('/:studyId/:id', authenticateToken, async (req, res) => {
  let connection;
  try {
    const { studyId, id } = req.params;
    const userId = req.user.id;

    connection = await pool.getConnection();

    const [result] = await connection.query(
      'DELETE FROM measurements WHERE id = ? AND study_id = ? AND user_id = ?',
      [id, studyId, userId]
    );

    connection.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({
        error: {
          message: 'Measurement not found',
          status: 404,
        },
      });
    }

    res.json({
      message: 'Measurement deleted successfully',
      id,
    });
  } catch (error) {
    if (connection) connection.release();
    console.error('Delete measurement error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to delete measurement',
        status: 500,
        },
    });
  }
});

/**
 * POST /api/measurements/:studyId/export
 * Export measurements to JSON
 */
router.post('/:studyId/export', authenticateToken, async (req, res) => {
  let connection;
  try {
    const { studyId } = req.params;
    const userId = req.user.id;

    connection = await pool.getConnection();

    const [measurements] = await connection.query(
      `SELECT id, study_id as studyId, measurement_type as type, value, unit, 
              tooth_number as toothNumber, data, created_at as createdAt, updated_at as updatedAt
       FROM measurements 
       WHERE study_id = ? AND user_id = ?
       ORDER BY created_at ASC`,
      [studyId, userId]
    );

    const [users] = await connection.query(
      'SELECT name, email, practice FROM users WHERE id = ?',
      [userId]
    );

    connection.release();

    // Parse JSON data field
    const parsedMeasurements = measurements.map(m => ({
      ...m,
      data: typeof m.data === 'string' ? JSON.parse(m.data) : m.data,
    }));

    const exportData = {
      studyId,
      exportDate: new Date().toISOString(),
      user: users[0] || {},
      measurements: parsedMeasurements,
      count: parsedMeasurements.length,
    };

    res.json(exportData);
  } catch (error) {
    if (connection) connection.release();
    console.error('Export measurements error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to export measurements',
        status: 500,
      },
    });
  }
});

module.exports = router;

