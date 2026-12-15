const express = require('express');
const app = express();

const PORT = process.env.PORT || 3000;

// Middleware to parse incoming JSON requests
app.use(express.json());

// Basic root route
app.get('/', (req, res) => {
  res.json({ message: 'Server is running!' });
});

// Example GET route
app.get('/api/users', (req, res) => {
  res.json([
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob' }
  ]);
});

// Example POST route
app.post('/api/users', (req, res) => {
  const newUser = req.body;
  res.status(201).json({
    message: 'User created',
    data: newUser
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});