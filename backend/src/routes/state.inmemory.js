const express = require('express');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// In-memory state storage (replace with database in production)
const viewerStates = new Map();

/**
 * GET /api/state/:studyId
 * Get viewer state for a study
 */
router.get('/:studyId', authenticateToken, (req, res) => {
  try {
    const { studyId } = req.params;
    const userId = req.user.id;
    const key = `${userId}:${studyId}`;

    const state = viewerStates.get(key);

    if (!state) {
      return res.status(404).json({
        error: {
          message: 'State not found',
          status: 404,
        },
      });
    }

    res.json({
      state: state.data,
      updatedAt: state.updatedAt,
    });
  } catch (error) {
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
router.post('/:studyId', authenticateToken, (req, res) => {
  try {
    const { studyId } = req.params;
    const userId = req.user.id;
    const key = `${userId}:${studyId}`;
    const { state } = req.body;

    if (!state) {
      return res.status(400).json({
        error: {
          message: 'State data is required',
          status: 400,
        },
      });
    }

    const stateData = {
      data: state,
      userId,
      studyId,
      updatedAt: new Date().toISOString(),
    };

    viewerStates.set(key, stateData);

    res.json({
      message: 'State saved successfully',
      updatedAt: stateData.updatedAt,
    });
  } catch (error) {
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
router.delete('/:studyId', authenticateToken, (req, res) => {
  try {
    const { studyId } = req.params;
    const userId = req.user.id;
    const key = `${userId}:${studyId}`;

    const deleted = viewerStates.delete(key);

    if (!deleted) {
      return res.status(404).json({
        error: {
          message: 'State not found',
          status: 404,
        },
      });
    }

    res.json({
      message: 'State deleted successfully',
    });
  } catch (error) {
    console.error('Delete state error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to delete state',
        status: 500,
      },
    });
  }
});

/**
 * GET /api/state/user/all
 * Get all states for current user
 */
router.get('/user/all', authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const userStates = [];

    for (const [key, value] of viewerStates.entries()) {
      if (value.userId === userId) {
        userStates.push({
          studyId: value.studyId,
          updatedAt: value.updatedAt,
        });
      }
    }

    res.json({
      states: userStates,
      count: userStates.length,
    });
  } catch (error) {
    console.error('Get all states error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to retrieve states',
        status: 500,
      },
    });
  }
});

module.exports = router;

