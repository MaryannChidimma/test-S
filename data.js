const { v4: uuidv4 } = require('uuid');

const menu = [
  { id: 'm1', name: 'Margherita Pizza', price: 10.5, description: 'Classic cheese & tomato' },
  { id: 'm2', name: 'Spicy Ramen', price: 12.0, description: 'Rich broth with spice' },
  { id: 'm3', name: 'Caesar Salad', price: 8.0, description: 'Crisp romaine, parmesan' },
  { id: 'm4', name: 'Cheeseburger', price: 11.0, description: 'Juicy beef patty, cheese' }
];

const orders = [];

function createOrder({ items = [], customer = {} }) {
  const id = uuidv4();
  const total = items.reduce((s, it) => s + it.price * it.quantity, 0);
  const order = { id, items, customer, total, createdAt: new Date().toISOString(), status: 'received' };
  orders.push(order);
  return order;
}

module.exports = { menu, orders, createOrder };
