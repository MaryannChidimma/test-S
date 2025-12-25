Backend API (Express)

Endpoints:
- `GET /api/menu` — list menu items
- `POST /api/orders` — create order, body: `{ items: [{id, name, price, quantity}], customer: {name, phone} }`
- `GET /api/orders/:id` — get order

Run:
```bash
cd backend
npm install
npm run start
```
