# Arsitektur Sistem - Anugerah Resto

## Overview

Sistem Manajemen Restoran Anugerah Resto dibangun dengan arsitektur microservices menggunakan GraphQL sebagai API layer dan Docker untuk containerization.

## Arsitektur Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      Client Applications                      │
│              (Web, Mobile, Admin Dashboard)                  │
└───────────────────────┬───────────────────────────────────────┘
                        │
                        │ GraphQL
                        │
        ┌───────────────┴───────────────┐
        │                               │
┌───────▼────────┐            ┌─────────▼──────────┐
│  Order Service │            │  Kitchen Service  │
│   (Port 4004)  │───────────▶│    (Port 4001)    │
│    MongoDB     │  GraphQL   │      MySQL        │
└───────┬────────┘            └───────────────────┘
        │
        │ GraphQL
        │
┌───────▼────────┐            ┌─────────▼──────────┐
│Inventory Service│            │   User Service     │
│  (Port 4002)    │            │    (Port 4003)     │
│     MySQL       │            │      MySQL         │
└─────────────────┘            └───────────────────┘
```

## Komponen Sistem

### 1. Kitchen Service (Port 4001)
**Database**: MySQL
**Fungsi**:
- Mengelola antrian pesanan dapur
- Assignment chef ke pesanan
- Tracking status persiapan makanan
- Estimasi waktu penyelesaian

**Tabel Database**:
- `kitchen_orders`: Pesanan yang masuk ke dapur
- `chefs`: Data koki dan status mereka

**Integrasi**:
- Menerima pesanan dari Order Service
- Update status ke Order Service saat selesai

### 2. Inventory Service (Port 4002)
**Database**: MySQL
**Fungsi**:
- Manajemen stok bahan baku
- Tracking supplier
- Purchase order management
- Stock movement tracking

**Tabel Database**:
- `suppliers`: Data supplier
- `ingredients`: Bahan baku dan stok
- `stock_movements`: History pergerakan stok
- `purchase_orders`: Purchase order ke supplier
- `purchase_order_items`: Item dalam purchase order

**Integrasi**:
- Menerima request reduce stock dari Order Service
- Menyediakan API untuk check stock availability

### 3. User Service (Port 4003)
**Database**: MySQL
**Fungsi**:
- Manajemen data staff
- Manajemen data customer
- Loyalty program management
- Authentication & authorization

**Tabel Database**:
- `staff`: Data karyawan
- `customers`: Data pelanggan
- `loyalty_programs`: Program loyalitas
- `customer_loyalty`: Loyalty data per customer
- `loyalty_transactions`: Transaksi loyalty points

**Integrasi**:
- Menerima request earn/redeem points dari Order Service
- Validasi customer untuk Order Service

### 4. Order Service (Port 4004)
**Database**: MongoDB
**Fungsi**:
- Katalog menu
- Shopping cart management
- Order management
- Transaction recording
- **Orchestrator** untuk integrasi antar service

**Collections**:
- `menus`: Katalog menu
- `carts`: Shopping cart
- `orders`: Pesanan dan transaksi

**Integrasi**:
- **Mengkonsumsi** semua service lainnya:
  - Kitchen Service: Kirim pesanan ke dapur
  - Inventory Service: Check dan reduce stock
  - User Service: Earn loyalty points

## Alur Kerja Sistem

### Alur Membuat Pesanan

1. **Customer memilih menu** → Order Service (query menu)
2. **Check stock** → Order Service → Inventory Service
3. **Create order** → Order Service (simpan ke MongoDB)
4. **Send to kitchen** → Order Service → Kitchen Service (create kitchen order)
5. **Reduce stock** → Order Service → Inventory Service (reduce stock)
6. **Earn points** → Order Service → User Service (jika ada customerId)

### Alur Update Status Pesanan

1. **Kitchen mulai prepare** → Kitchen Service (update status)
2. **Order ready** → Kitchen Service (update status)
3. **Order Service sync** → Order Service (update kitchenStatus)
4. **Order completed** → Order Service (update orderStatus)
5. **Kitchen Service cleanup** → Kitchen Service (complete order)

## Teknologi Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **API**: GraphQL (Apollo Server)
- **Database**: 
  - MySQL 8.0 (Kitchen, Inventory, User Service)
  - MongoDB 7.0 (Order Service)

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Network**: Docker bridge network
- **Service Discovery**: Docker service names

## Database Schema

### MySQL Services

#### Kitchen Service
- `kitchen_orders`: id, order_id, table_number, status, items (JSON), chef_id, etc.
- `chefs`: id, name, specialization, status, current_orders

#### Inventory Service
- `suppliers`: id, name, contact_person, email, phone, address
- `ingredients`: id, name, unit, category, min_stock_level, current_stock, supplier_id
- `stock_movements`: id, ingredient_id, movement_type, quantity, reason, reference_id
- `purchase_orders`: id, supplier_id, order_number, status, total_amount
- `purchase_order_items`: id, purchase_order_id, ingredient_id, quantity, unit_price

#### User Service
- `staff`: id, employee_id, name, email, role, department, password_hash
- `customers`: id, customer_id, name, email, phone, address
- `loyalty_programs`: id, name, points_per_rupiah, min_points_to_redeem
- `customer_loyalty`: id, customer_id, loyalty_program_id, total_points, tier
- `loyalty_transactions`: id, customer_loyalty_id, transaction_type, points, order_id

### MongoDB (Order Service)

#### Collections
- `menus`: menuId, name, category, price, ingredients, available
- `carts`: cartId, customerId, tableNumber, items, total, status
- `orders`: orderId, customerId, tableNumber, items, total, orderStatus, paymentStatus

## Communication Pattern

### Synchronous Communication
- Semua komunikasi antar service menggunakan **GraphQL over HTTP**
- Request/Response pattern untuk real-time operations

### Error Handling
- Setiap service menangani error secara independent
- Order Service menggunakan try-catch untuk setiap service call
- Flag-based success indicators (`kitchenOrderCreated`, `stockUpdated`)

### Data Consistency
- **Eventual Consistency**: Setiap service memiliki database sendiri
- **Compensation**: Jika salah satu service gagal, order tetap dibuat dengan flag error
- **Idempotency**: Menggunakan unique IDs untuk mencegah duplicate operations

## Deployment

### Development
```bash
docker-compose up --build
```

### Production Considerations
1. **Environment Variables**: Gunakan secrets management
2. **Health Checks**: Implement health check endpoints
3. **Monitoring**: Add logging dan monitoring
4. **Scaling**: Setiap service bisa di-scale independently
5. **Load Balancing**: Add load balancer untuk production

## Security

1. **Authentication**: JWT tokens untuk staff (User Service)
2. **Authorization**: Role-based access control
3. **Input Validation**: GraphQL schema validation
4. **SQL Injection**: Parameterized queries (MySQL)
5. **NoSQL Injection**: Mongoose validation (MongoDB)

## Scalability

- **Horizontal Scaling**: Setiap service bisa di-scale secara independent
- **Database Scaling**: 
  - MySQL: Read replicas, sharding
  - MongoDB: Replica sets, sharding
- **Caching**: Redis untuk frequently accessed data
- **Message Queue**: RabbitMQ/Kafka untuk async operations (future)

## Monitoring & Logging

- **Logging**: Console logging untuk development
- **Metrics**: Add Prometheus metrics (future)
- **Tracing**: Distributed tracing dengan Jaeger (future)
- **Health Checks**: Database connection checks

