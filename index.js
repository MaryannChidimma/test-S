const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { menu, orders, createOrder } = require('./data');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(bodyParser.json());

// Validation middleware for order items
function validateOrderItems(items) {
  if (!items || !Array.isArray(items) || items.length === 0) {
    return { valid: false, error: 'Order must contain items' };
  }

  for (const item of items) {
    if (!item.id || typeof item.id !== 'string') {
      return { valid: false, error: 'Each item must have a valid id' };
    }
    if (!item.name || typeof item.name !== 'string') {
      return { valid: false, error: 'Each item must have a valid name' };
    }
    if (typeof item.price !== 'number' || item.price < 0) {
      return { valid: false, error: 'Each item must have a valid non-negative price' };
    }
    if (typeof item.quantity !== 'number' || item.quantity <= 0 || !Number.isInteger(item.quantity)) {
      return { valid: false, error: 'Each item must have a valid positive integer quantity' };
    }
  }

  return { valid: true };
}

app.get('/api/menu', (req, res) => {
  res.json(menu);
});

app.get('/api/orders', (req, res) => {
  res.json(orders);
});

app.get('/api/orders/:id', (req, res) => {
  const found = orders.find(o => o.id === req.params.id);
  if (!found) return res.status(404).json({ error: 'Order not found' });
  res.json(found);
});

app.post('/api/orders', (req, res) => {
  const { items, customer } = req.body;
  
  // Validate items
  const validation = validateOrderItems(items);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  // Validate customer (optional but if provided, should have name)
  if (customer && typeof customer !== 'object') {
    return res.status(400).json({ error: 'Customer must be an object' });
  }

  try {
    const order = createOrder({ items, customer: customer || {} });
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create order', message: error.message });
  }
});

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// Only start server if this file is run directly (not when imported for testing)
if (require.main === module) {
  const server = app.listen(PORT, () => {
    console.log(`Vibe Food backend listening on http://localhost:${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Please stop the other process or use a different port.`);
      console.error(`You can kill the process using: lsof -ti:${PORT} | xargs kill -9`);
      process.exit(1);
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });
}

module.exports = app;
