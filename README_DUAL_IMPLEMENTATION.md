# Dual Implementation - Node.js & Python

Project ini memiliki **dua implementasi lengkap** untuk setiap service:

## 🎯 Implementasi yang Tersedia

### 1. Node.js dengan Apollo Server (GraphQL)
- **Location**: `kitchen-service/`, `inventory-service/`, dll
- **GraphQL**: Apollo Server
- **Framework**: Express.js
- **Database**: mysql2, mongoose

### 2. Python dengan Strawberry GraphQL
- **Location**: `kitchen-service-python/`, `inventory-service-python/`, dll
- **GraphQL**: Strawberry GraphQL
- **Framework**: FastAPI
- **Database**: mysql-connector-python, motor

## 🚀 Quick Start

### Node.js (Apollo Server)

```bash
# Jalankan Node.js services
docker-compose up --build

# Migration
docker exec kitchen-service npm run migrate
docker exec inventory-service npm run migrate
docker exec user-service npm run migrate
docker exec order-service npm run seed
```

### Python (Strawberry GraphQL)

```bash
# Jalankan Python services
docker-compose -f docker-compose-python.yml up --build

# Migration
docker exec kitchen-service-python python src/database/migrate.py
docker exec inventory-service-python python src/database/migrate.py
docker exec user-service-python python src/database/migrate.py
docker exec order-service-python python src/database/seed.py
```

## 📊 Endpoints

Kedua implementasi menghasilkan GraphQL API yang **identik**:

- Kitchen: http://localhost:4001/graphql
- Inventory: http://localhost:4002/graphql
- User: http://localhost:4003/graphql
- Order: http://localhost:4004/graphql

## ✅ Fitur yang Sama

- ✅ GraphQL API identik
- ✅ Query & Mutation sama
- ✅ Database schema sama
- ✅ Integrasi antar service sama
- ✅ Integrasi Toko Sembako sama

## 📝 Perbedaan

| Aspek | Node.js (Apollo) | Python (Strawberry) |
|-------|-----------------|---------------------|
| Schema | SDL (String) | Code-first (Classes) |
| Type Safety | Runtime | Compile-time |
| Framework | Express.js | FastAPI |

Lihat [DUAL_IMPLEMENTATION_GUIDE.md](DUAL_IMPLEMENTATION_GUIDE.md) untuk detail lengkap.

