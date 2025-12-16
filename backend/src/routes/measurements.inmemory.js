const express = require('express');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// In-memory measurements storage (replace with database in production)
const measurements = new Map();

/**
 * GET /api/measurements/:studyId
 * Get all measurements for a study
 */
router.get('/:studyId', authenticateToken, (req, res) => {
  try {
    const { studyId } = req.params;
    const userId = req.user.id;
    const key = `${userId}:${studyId}`;

    const studyMeasurements = measurements.get(key) || [];

    res.json({
      measurements: studyMeasurements,
      count: studyMeasurements.length,
    });
  } catch (error) {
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
 * Save measurements for a study
 */
router.post('/:studyId', authenticateToken, (req, res) => {
  try {
    const { studyId } = req.params;
    const userId = req.user.id;
    const key = `${userId}:${studyId}`;
    const { measurement } = req.body;

    if (!measurement) {
      return res.status(400).json({
        error: {
          message: 'Measurement data is required',
          status: 400,
        },
      });
    }

    const studyMeasurements = measurements.get(key) || [];
    
    const newMeasurement = {
      ...measurement,
      id: Date.now().toString(),
      userId,
      studyId,
      createdAt: new Date().toISOString(),
    };

    studyMeasurements.push(newMeasurement);
    measurements.set(key, studyMeasurements);

    res.status(201).json({
      message: 'Measurement saved successfully',
      measurement: newMeasurement,
    });
  } catch (error) {
    console.error('Save measurement error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to save measurement',
        status: 500,
      },
    });
  }
});

/**
 * PUT /api/measurements/:studyId/:measurementId
 * Update a measurement
 */
router.put('/:studyId/:measurementId', authenticateToken, (req, res) => {
  try {
    const { studyId, measurementId } = req.params;
    const userId = req.user.id;
    const key = `${userId}:${studyId}`;
    const { measurement } = req.body;

    const studyMeasurements = measurements.get(key) || [];
    const index = studyMeasurements.findIndex(m => m.id === measurementId);

    if (index === -1) {
      return res.status(404).json({
        error: {
          message: 'Measurement not found',
          status: 404,
        },
      });
    }

    studyMeasurements[index] = {
      ...studyMeasurements[index],
      ...measurement,
      updatedAt: new Date().toISOString(),
    };

    measurements.set(key, studyMeasurements);

    res.json({
      message: 'Measurement updated successfully',
      measurement: studyMeasurements[index],
    });
  } catch (error) {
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
 * DELETE /api/measurements/:studyId/:measurementId
 * Delete a measurement
 */
router.delete('/:studyId/:measurementId', authenticateToken, (req, res) => {
  try {
    const { studyId, measurementId } = req.params;
    const userId = req.user.id;
    const key = `${userId}:${studyId}`;

    const studyMeasurements = measurements.get(key) || [];
    const filteredMeasurements = studyMeasurements.filter(m => m.id !== measurementId);

    if (filteredMeasurements.length === studyMeasurements.length) {
      return res.status(404).json({
        error: {
          message: 'Measurement not found',
          status: 404,
        },
      });
    }

    measurements.set(key, filteredMeasurements);

    res.json({
      message: 'Measurement deleted successfully',
    });
  } catch (error) {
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
 * Export measurements as JSON
 */
router.post('/:studyId/export', authenticateToken, (req, res) => {
  try {
    const { studyId } = req.params;
    const userId = req.user.id;
    const key = `${userId}:${studyId}`;

    const studyMeasurements = measurements.get(key) || [];

    const exportData = {
      studyId,
      exportDate: new Date().toISOString(),
      exportedBy: req.user.name,
      totalMeasurements: studyMeasurements.length,
      measurements: studyMeasurements,
    };

    res.json(exportData);
  } catch (error) {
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

