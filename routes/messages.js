const express = require('express');
const router = express.Router();
const firestoreService = require('../services/firestoreService');

// GET /api/messages - Get all messages
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const messages = await firestoreService.getMessages(limit);
    
    res.json({
      success: true,
      data: messages,
      count: messages.length
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/messages/:id - Get message by ID
router.get('/:id', async (req, res) => {
  try {
    const message = await firestoreService.getMessageById(req.params.id);
    
    res.json({
      success: true,
      data: message
    });
  } catch (error) {
    console.error('Error fetching message:', error);
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/messages - Create new message
router.post('/', async (req, res) => {
  try {
    const { text, sender, userId } = req.body;
    
    if (!text || !sender) {
      return res.status(400).json({
        success: false,
        error: 'Text and sender are required'
      });
    }

    const messageData = {
      text,
      sender,
      userId: userId || null,
      timestamp: new Date()
    };

    const newMessage = await firestoreService.createMessage(messageData);
    
    res.status(201).json({
      success: true,
      data: newMessage
    });
  } catch (error) {
    console.error('Error creating message:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/messages/:id - Update message
router.put('/:id', async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text) {
      return res.status(400).json({
        success: false,
        error: 'Text is required'
      });
    }

    const updateData = {
      text,
      updatedAt: new Date()
    };

    const updatedMessage = await firestoreService.updateMessage(req.params.id, updateData);
    
    res.json({
      success: true,
      data: updatedMessage
    });
  } catch (error) {
    console.error('Error updating message:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/messages/:id - Delete message
router.delete('/:id', async (req, res) => {
  try {
    const result = await firestoreService.deleteMessage(req.params.id);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router; 