const request = require('supertest');
const app = require('./index');
const { orders } = require('./data');

describe('Vibe Food API Tests', () => {
  beforeEach(() => {
    // Clear orders before each test
    orders.length = 0;
  });

  describe('GET /api/menu', () => {
    test('should return menu items', async () => {
      const response = await request(app)
        .get('/api/menu')
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('name');
      expect(response.body[0]).toHaveProperty('price');
    });
  });

  describe('GET /api/orders', () => {
    test('should return empty orders array initially', async () => {
      const response = await request(app)
        .get('/api/orders')
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBe(0);
    });

    test('should return all orders after creating some', async () => {
      // Create an order first
      const orderData = {
        items: [{ id: 'm1', name: 'Margherita Pizza', price: 10.5, quantity: 2 }],
        customer: { name: 'John Doe', phone: '123-456-7890' }
      };

      await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(201);

      const response = await request(app)
        .get('/api/orders')
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBe(1);
    });
  });

  describe('GET /api/orders/:id', () => {
    test('should return 404 for non-existent order', async () => {
      await request(app)
        .get('/api/orders/non-existent-id')
        .expect(404)
        .expect(res => {
          expect(res.body).toHaveProperty('error', 'Order not found');
        });
    });

    test('should return order by id', async () => {
      // Create an order first
      const orderData = {
        items: [{ id: 'm1', name: 'Margherita Pizza', price: 10.5, quantity: 1 }],
        customer: { name: 'Jane Doe', phone: '987-654-3210' }
      };

      const createResponse = await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(201);

      const orderId = createResponse.body.id;

      const response = await request(app)
        .get(`/api/orders/${orderId}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', orderId);
      expect(response.body).toHaveProperty('items');
      expect(response.body).toHaveProperty('customer');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('status', 'received');
    });
  });

  describe('POST /api/orders', () => {
    test('should create a new order', async () => {
      const orderData = {
        items: [
          { id: 'm1', name: 'Margherita Pizza', price: 10.5, quantity: 2 },
          { id: 'm2', name: 'Spicy Ramen', price: 12.0, quantity: 1 }
        ],
        customer: { name: 'Test User', phone: '555-1234' }
      };

      const response = await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('items');
      expect(response.body).toHaveProperty('customer');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('status', 'received');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body.items.length).toBe(2);
      expect(response.body.total).toBe(33.0); // (10.5 * 2) + (12.0 * 1)
    });

    test('should return 400 if items array is empty', async () => {
      const orderData = {
        items: [],
        customer: { name: 'Test User', phone: '555-1234' }
      };

      await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(400)
        .expect(res => {
          expect(res.body).toHaveProperty('error', 'Order must contain items');
        });
    });

    test('should return 400 if items is missing', async () => {
      const orderData = {
        customer: { name: 'Test User', phone: '555-1234' }
      };

      await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(400)
        .expect(res => {
          expect(res.body).toHaveProperty('error', 'Order must contain items');
        });
    });

    test('should calculate total correctly', async () => {
      const orderData = {
        items: [
          { id: 'm1', name: 'Margherita Pizza', price: 10.5, quantity: 3 },
          { id: 'm3', name: 'Caesar Salad', price: 8.0, quantity: 2 }
        ],
        customer: { name: 'Test User', phone: '555-1234' }
      };

      const response = await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(201);

      const expectedTotal = (10.5 * 3) + (8.0 * 2); // 31.5 + 16 = 47.5
      expect(response.body.total).toBe(expectedTotal);
    });

    test('should return 400 if item id is missing', async () => {
      const orderData = {
        items: [{ name: 'Test Item', price: 10.5, quantity: 1 }],
        customer: { name: 'Test User' }
      };

      await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(400)
        .expect(res => {
          expect(res.body).toHaveProperty('error', 'Each item must have a valid id');
        });
    });

    test('should return 400 if item name is missing', async () => {
      const orderData = {
        items: [{ id: 'm1', price: 10.5, quantity: 1 }],
        customer: { name: 'Test User' }
      };

      await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(400)
        .expect(res => {
          expect(res.body).toHaveProperty('error', 'Each item must have a valid name');
        });
    });

    test('should return 400 if item price is negative', async () => {
      const orderData = {
        items: [{ id: 'm1', name: 'Test Item', price: -10.5, quantity: 1 }],
        customer: { name: 'Test User' }
      };

      await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(400)
        .expect(res => {
          expect(res.body).toHaveProperty('error', 'Each item must have a valid non-negative price');
        });
    });

    test('should return 400 if item quantity is zero', async () => {
      const orderData = {
        items: [{ id: 'm1', name: 'Test Item', price: 10.5, quantity: 0 }],
        customer: { name: 'Test User' }
      };

      await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(400)
        .expect(res => {
          expect(res.body).toHaveProperty('error', 'Each item must have a valid positive integer quantity');
        });
    });

    test('should return 400 if item quantity is negative', async () => {
      const orderData = {
        items: [{ id: 'm1', name: 'Test Item', price: 10.5, quantity: -1 }],
        customer: { name: 'Test User' }
      };

      await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(400)
        .expect(res => {
          expect(res.body).toHaveProperty('error', 'Each item must have a valid positive integer quantity');
        });
    });

    test('should return 400 if item quantity is not an integer', async () => {
      const orderData = {
        items: [{ id: 'm1', name: 'Test Item', price: 10.5, quantity: 1.5 }],
        customer: { name: 'Test User' }
      };

      await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(400)
        .expect(res => {
          expect(res.body).toHaveProperty('error', 'Each item must have a valid positive integer quantity');
        });
    });

    test('should return 400 if customer is not an object', async () => {
      const orderData = {
        items: [{ id: 'm1', name: 'Test Item', price: 10.5, quantity: 1 }],
        customer: 'invalid'
      };

      await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(400)
        .expect(res => {
          expect(res.body).toHaveProperty('error', 'Customer must be an object');
        });
    });

    test('should accept order without customer', async () => {
      const orderData = {
        items: [{ id: 'm1', name: 'Test Item', price: 10.5, quantity: 1 }]
      };

      const response = await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(201);

      expect(response.body).toHaveProperty('customer', {});
    });
  });

  describe('404 Handler', () => {
    test('should return 404 for undefined routes', async () => {
      await request(app)
        .get('/api/nonexistent')
        .expect(404)
        .expect(res => {
          expect(res.body).toHaveProperty('error', 'Route not found');
        });
    });
  });
});

