# Setup Guide - Anugerah Resto

Panduan lengkap untuk setup dan menjalankan sistem Anugerah Resto.

## Prerequisites

1. **Docker** (versi 20.10+)
2. **Docker Compose** (versi 2.0+)
3. **Git** (untuk clone repository)
4. **Node.js 18+** (untuk development lokal, opsional)

## Quick Start dengan Docker

### 1. Clone Repository

```bash
git clone <repository-url>
cd anugerah-resto
```

### 2. Build dan Jalankan Semua Services

```bash
# Build dan start semua containers
docker-compose up --build

# Atau jalankan di background
docker-compose up -d --build
```

### 3. Setup Database (Migration)

Setelah semua container berjalan, jalankan migration untuk setiap service:

```bash
# Kitchen Service
docker exec kitchen-service npm run migrate

# Inventory Service
docker exec inventory-service npm run migrate

# User Service
docker exec user-service npm run migrate

# Order Service (seed data)
docker exec order-service npm run seed
```

### 4. Verifikasi Services

Akses GraphQL Playground untuk setiap service:

- **Kitchen Service**: http://localhost:4001/graphql
- **Inventory Service**: http://localhost:4002/graphql
- **User Service**: http://localhost:4003/graphql
- **Order Service**: http://localhost:4004/graphql

## Development Setup (Lokal)

### 1. Install Dependencies

```bash
# Kitchen Service
cd kitchen-service
npm install

# Inventory Service
cd ../inventory-service
npm install

# User Service
cd ../user-service
npm install

# Order Service
cd ../order-service
npm install
```

### 2. Setup Database

#### MySQL Services

Pastikan MySQL berjalan di localhost dengan ports:
- Kitchen DB: 3307
- Inventory DB: 3308
- User DB: 3309

Atau gunakan Docker untuk database saja:

```bash
docker-compose up kitchen-db inventory-db user-db order-db
```

#### MongoDB

Pastikan MongoDB berjalan di localhost:27017

Atau gunakan Docker:

```bash
docker-compose up order-db
```

### 3. Environment Variables

Buat file `.env` di setiap service folder:

#### kitchen-service/.env
```env
PORT=4001
DB_HOST=localhost
DB_PORT=3307
DB_USER=kitchen_user
DB_PASSWORD=kitchen_pass
DB_NAME=kitchen_db
ORDER_SERVICE_URL=http://localhost:4004/graphql
```

#### inventory-service/.env
```env
PORT=4002
DB_HOST=localhost
DB_PORT=3308
DB_USER=inventory_user
DB_PASSWORD=inventory_pass
DB_NAME=inventory_db
ORDER_SERVICE_URL=http://localhost:4004/graphql
```

#### user-service/.env
```env
PORT=4003
DB_HOST=localhost
DB_PORT=3309
DB_USER=user_user
DB_PASSWORD=user_pass
DB_NAME=user_db
ORDER_SERVICE_URL=http://localhost:4004/graphql
```

#### order-service/.env
```env
PORT=4004
MONGO_URI=mongodb://localhost:27017/order_db
KITCHEN_SERVICE_URL=http://localhost:4001/graphql
INVENTORY_SERVICE_URL=http://localhost:4002/graphql
USER_SERVICE_URL=http://localhost:4003/graphql
```

### 4. Run Migrations

```bash
# Kitchen Service
cd kitchen-service
npm run migrate

# Inventory Service
cd ../inventory-service
npm run migrate

# User Service
cd ../user-service
npm run migrate

# Order Service
cd ../order-service
npm run seed
```

### 5. Start Services

Buka terminal terpisah untuk setiap service:

```bash
# Terminal 1 - Kitchen Service
cd kitchen-service
npm run dev

# Terminal 2 - Inventory Service
cd inventory-service
npm run dev

# Terminal 3 - User Service
cd user-service
npm run dev

# Terminal 4 - Order Service
cd order-service
npm run dev
```

## Testing

### Test dengan GraphQL Playground

1. Buka http://localhost:4004/graphql (Order Service)
2. Test query:

```graphql
query {
  menus {
    name
    price
    category
  }
}
```

3. Test mutation:

```graphql
mutation {
  createOrder(input: {
    orderId: "ORD001"
    tableNumber: "T01"
    items: [
      {
        menuId: "MENU001"
        name: "Nasi Goreng Spesial"
        quantity: 2
        price: 25000
      }
    ]
  }) {
    order {
      orderId
      total
    }
    kitchenOrderCreated
    stockUpdated
    message
  }
}
```

### Test Integrasi

1. **Create Order** di Order Service
2. **Check Kitchen Order** di Kitchen Service (http://localhost:4001/graphql):

```graphql
query {
  kitchenOrders(status: pending) {
    orderId
    tableNumber
    status
  }
}
```

3. **Check Stock** di Inventory Service (http://localhost:4002/graphql):

```graphql
query {
  stockMovements(movementType: out) {
    ingredient {
      name
    }
    quantity
    reason
  }
}
```

4. **Check Loyalty Points** di User Service (http://localhost:4003/graphql):

```graphql
query {
  customerLoyalty(customerId: "1") {
    totalPoints
    availablePoints
    tier
  }
}
```

## Troubleshooting

### Database Connection Error

**Problem**: Service tidak bisa connect ke database

**Solution**:
1. Pastikan database container berjalan: `docker ps`
2. Check database logs: `docker logs kitchen-db`
3. Pastikan environment variables benar
4. Tunggu beberapa detik untuk database siap (healthcheck)

### Service Tidak Bisa Komunikasi

**Problem**: Order Service tidak bisa call service lain

**Solution**:
1. Pastikan semua service berjalan
2. Check network: `docker network ls`
3. Pastikan service URLs benar (gunakan service names di Docker)
4. Check service logs: `docker logs order-service`

### Port Already in Use

**Problem**: Port sudah digunakan

**Solution**:
1. Stop service yang menggunakan port tersebut
2. Atau ubah port di docker-compose.yml dan .env

### Migration Error

**Problem**: Migration gagal

**Solution**:
1. Pastikan database sudah running
2. Check database credentials
3. Hapus database dan jalankan ulang migration
4. Check migration script untuk syntax errors

## Production Deployment

### 1. Environment Variables

Gunakan secrets management (Docker secrets, Kubernetes secrets, atau environment files)

### 2. Database Backup

Setup regular backup untuk semua database:
- MySQL: mysqldump
- MongoDB: mongodump

### 3. Monitoring

Add monitoring tools:
- Prometheus untuk metrics
- Grafana untuk visualization
- ELK stack untuk logging

### 4. Load Balancing

Add load balancer (Nginx, HAProxy) di depan services

### 5. SSL/TLS

Setup SSL certificates untuk production

## Next Steps

1. Setup CI/CD pipeline
2. Add unit tests dan integration tests
3. Setup monitoring dan alerting
4. Implement caching (Redis)
5. Add message queue untuk async operations
6. Setup API gateway
7. Implement rate limiting
8. Add authentication middleware

