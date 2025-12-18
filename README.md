# Warung Makan (Anugerah Resto) - Sistem Manajemen Restoran

Sistem manajemen restoran berbasis microservices dengan arsitektur terintegrasi menggunakan GraphQL dan Docker.

## 🏗️ Arsitektur Sistem

Sistem ini terdiri dari 4 layanan microservices:

1. **Kitchen Service** (Port 4001, MySQL)
   - Pengelolaan antrian pesanan koki
   - Status pesanan dapur
   - Manajemen order queue

2. **Inventory Service** (Port 4002, MySQL)
   - Manajemen stok bahan baku
   - Supplier management
   - Tracking inventory

3. **User Service** (Port 4003, MySQL)
   - Manajemen data staf
   - Loyalty program pelanggan
   - Authentication & authorization

4. **Order Service** (Port 4004, MongoDB)
   - Katalog menu
   - Keranjang belanja
   - Pencatatan transaksi
   - Integrasi dengan semua service lainnya

## 🚀 Teknologi yang Digunakan

Project ini memiliki **dua implementasi lengkap**:

### Node.js Implementation
- **Node.js** dengan Express
- **GraphQL** (Apollo Server)
- **mysql2** (MySQL driver)
- **mongoose** (MongoDB driver)
- **axios** (HTTP client)

### Python Implementation
- **Python 3.11** dengan FastAPI
- **GraphQL** (Strawberry GraphQL)
- **mysql-connector-python** (MySQL driver)
- **motor** (MongoDB async driver)
- **httpx** (HTTP client)

### Infrastructure
- **Docker** & Docker Compose
- **MySQL** (untuk Kitchen, Inventory, User Service)
- **MongoDB** (untuk Order Service)

> **Note**: Lihat [DUAL_IMPLEMENTATION_GUIDE.md](DUAL_IMPLEMENTATION_GUIDE.md) untuk detail kedua implementasi.

## 📋 Prerequisites

- Docker & Docker Compose
- Node.js 18+ (untuk development lokal)
- Git

## 🔧 Instalasi & Menjalankan

### Menggunakan Docker Compose (Recommended)

#### Node.js Implementation (Apollo Server)

```bash
# Clone repository
git clone <repository-url>
cd anugerah-resto

# Build dan jalankan semua services (Node.js)
docker-compose up --build

# Atau jalankan di background
docker-compose up -d --build
```

#### Python Implementation (Strawberry GraphQL)

```bash
# Build dan jalankan semua services (Python)
docker-compose -f docker-compose-python.yml up --build

# Atau jalankan di background
docker-compose -f docker-compose-python.yml up -d --build
```

### Setup Database (Migration)

Setelah semua container berjalan, jalankan migration:

**Node.js:**
```bash
docker exec kitchen-service npm run migrate
docker exec inventory-service npm run migrate
docker exec user-service npm run migrate
docker exec order-service npm run seed
```

**Python:**
```bash
docker exec kitchen-service-python python src/database/migrate.py
docker exec inventory-service-python python src/database/migrate.py
docker exec user-service-python python src/database/migrate.py
docker exec order-service-python python src/database/seed.py
```

### Development Lokal

```bash
# Install dependencies untuk setiap service
cd kitchen-service && npm install
cd ../inventory-service && npm install
cd ../user-service && npm install
cd ../order-service && npm install

# Setup database (pastikan MySQL dan MongoDB berjalan)
# Jalankan migration scripts di masing-masing service

# Jalankan setiap service
cd kitchen-service && npm run dev
cd ../inventory-service && npm run dev
cd ../user-service && npm run dev
cd ../order-service && npm run dev
```

## 🌐 Endpoints GraphQL

Setelah semua service berjalan, akses GraphQL Playground di:

- **Kitchen Service**: http://localhost:4001/graphql
- **Inventory Service**: http://localhost:4002/graphql
- **User Service**: http://localhost:4003/graphql
- **Order Service**: http://localhost:4004/graphql

## 📊 Database Ports

- **Kitchen DB**: localhost:3307
- **Inventory DB**: localhost:3308
- **User DB**: localhost:3309
- **Order DB**: localhost:27017

## 🔗 Integrasi Antar Service

### Order Service mengkonsumsi:
- Kitchen Service: Untuk mengirim pesanan ke dapur
- Inventory Service: Untuk cek stok bahan
- User Service: Untuk validasi user dan loyalty points

### Kitchen Service mengkonsumsi:
- Order Service: Untuk mendapatkan detail pesanan

### Inventory Service mengkonsumsi:
- Order Service: Untuk update stok setelah pesanan
- **Toko Sembako (Kelompok Lain)**: 
  - Product Service: Untuk mendapatkan data sayur/produk
  - Inventory Service: Untuk check stok produk
  - Order Service: Untuk membuat pesanan pembelian bahan baku

## 🌐 Integrasi Lintas Kelompok

Sistem ini terintegrasi dengan **Toko Sembako** (kelompok lain) untuk pembelian bahan baku:

- **Inventory Service** mengkonsumsi API dari Toko Sembako:
  - Product Service (port 4001) - Data sayur
  - Inventory Service (port 4000) - Stok produk  
  - Order Service (port 4002) - Pesanan

Lihat dokumentasi lengkap di [docs/CROSS_GROUP_INTEGRATION.md](docs/CROSS_GROUP_INTEGRATION.md)

## 📁 Struktur Project

```
anugerah-resto/
├── docker-compose.yml              # Node.js services
├── docker-compose-python.yml       # Python services
├── README.md
├── DUAL_IMPLEMENTATION_GUIDE.md
│
├── kitchen-service/                # Node.js (Apollo Server)
│   ├── src/
│   │   ├── index.js
│   │   ├── database/
│   │   └── graphql/
│   │       ├── typeDefs.js
│   │       └── resolvers.js
│   ├── package.json
│   └── Dockerfile
│
├── kitchen-service-python/         # Python (Strawberry GraphQL)
│   ├── src/
│   │   ├── main.py
│   │   ├── database/
│   │   └── graphql/
│   │       └── schema.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── inventory-service/              # Node.js
├── inventory-service-python/        # Python
├── user-service/                   # Node.js
├── user-service-python/            # Python
├── order-service/                  # Node.js
└── order-service-python/           # Python
```

## 🧪 Testing

```bash
# Test semua services
docker-compose up -d
# Akses GraphQL Playground dan test queries
```

## 📝 Dokumentasi

Lihat folder `docs/` untuk dokumentasi lengkap:
- Arsitektur sistem
- Schema GraphQL
- API Documentation
- Integration Guide

## 👥 Kontributor

- [Nama Anggota 1] - Kitchen Service
- [Nama Anggota 2] - Inventory Service
- [Nama Anggota 3] - User Service
- [Nama Anggota 4] - Order Service

## 📄 License

[Masukkan license jika ada]

