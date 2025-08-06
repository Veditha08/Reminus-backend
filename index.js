const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import Firebase configuration
require('./config/firebase');

// Import routes
const messagesRouter = require('./routes/messages');
const usersRouter = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to Reminus API',
    version: '1.0.0',
    features: ['Firebase Firestore', 'Real-time messaging', 'User management']
  });
});

// API routes
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    firebase: 'Connected'
  });
});

// Mount API routes
app.use('/api/messages', messagesRouter);
app.use('/api/users', usersRouter);

// Legacy routes (for backward compatibility)
app.get('/api/data', (req, res) => {
  res.json({
    message: 'Sample data from server',
    items: [
      { id: 1, name: 'Item 1' },
      { id: 2, name: 'Item 2' },
      { id: 3, name: 'Item 3' }
    ]
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: err.message 
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`API Documentation:`);
  console.log(`  - Messages: http://localhost:${PORT}/api/messages`);
  console.log(`  - Users: http://localhost:${PORT}/api/users`);
}); 