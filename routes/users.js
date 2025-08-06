const express = require('express');
const router = express.Router();
const firestoreService = require('../services/firestoreService');

// GET /api/users/:id - Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await firestoreService.getUserById(req.params.id);
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/users/email/:email - Get user by email
router.get('/email/:email', async (req, res) => {
  try {
    const user = await firestoreService.getUserByEmail(req.params.email);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error fetching user by email:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/users - Create new user
router.post('/', async (req, res) => {
  try {
    const { email, displayName, uid } = req.body;
    
    if (!email || !uid) {
      return res.status(400).json({
        success: false,
        error: 'Email and UID are required'
      });
    }

    // Check if user already exists
    const existingUser = await firestoreService.getUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'User already exists'
      });
    }

    const userData = {
      email,
      displayName: displayName || email.split('@')[0],
      uid,
      isActive: true,
      lastSeen: new Date()
    };

    const newUser = await firestoreService.createUser(userData);
    
    res.status(201).json({
      success: true,
      data: newUser
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/users/:id - Update user
router.put('/:id', async (req, res) => {
  try {
    const { displayName, isActive, lastSeen } = req.body;
    
    const updateData = {
      ...(displayName && { displayName }),
      ...(typeof isActive !== 'undefined' && { isActive }),
      ...(lastSeen && { lastSeen: new Date(lastSeen) }),
      updatedAt: new Date()
    };

    const updatedUser = await firestoreService.updateUser(req.params.id, updateData);
    
    res.json({
      success: true,
      data: updatedUser
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/users/stats - Get user statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const userStats = await firestoreService.getCollectionStats('users');
    
    res.json({
      success: true,
      data: userStats
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router; 