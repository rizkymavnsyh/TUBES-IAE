# Dual Implementation Guide - Node.js & Python

Project ini memiliki **dua implementasi lengkap** untuk setiap service:
1. **Node.js dengan Apollo Server** (GraphQL)
2. **Python dengan Strawberry GraphQL**

## 📁 Struktur Project

```
anugerah-resto/
├── docker-compose.yml              # Node.js services
├── docker-compose-python.yml       # Python services
│
├── kitchen-service/                # Node.js Implementation
│   ├── src/
│   │   ├── index.js
│   │   ├── database/
│   │   │   ├── connection.js
│   │   │   └── migrate.js
│   │   └── graphql/
│   │       ├── typeDefs.js        # Apollo Server SDL
│   │       └── resolvers.js
│   ├── package.json
│   └── Dockerfile
│
├── kitchen-service-python/         # Python Implementation
│   ├── src/
│   │   ├── main.py
│   │   ├── database/
│   │   │   ├── connection.py
│   │   │   └── migrate.py
│   │   └── graphql/
│   │       └── schema.py          # Strawberry GraphQL
│   ├── requirements.txt
│   └── Dockerfile
│
├── inventory-service/              # Node.js
├── inventory-service-python/        # Python
├── user-service/                   # Node.js
├── user-service-python/           # Python
├── order-service/                  # Node.js
└── order-service-python/          # Python
```

## 🚀 Cara Menjalankan

### Option 1: Node.js Implementation (Apollo Server)

```bash
# Build dan jalankan
docker-compose up --build

# Migration
docker exec kitchen-service npm run migrate
docker exec inventory-service npm run migrate
docker exec user-service npm run migrate
docker exec order-service npm run seed
```

**Endpoints:**
- Kitchen: http://localhost:4001/graphql
- Inventory: http://localhost:4002/graphql
- User: http://localhost:4003/graphql
- Order: http://localhost:4004/graphql

### Option 2: Python Implementation (Strawberry GraphQL)

```bash
# Build dan jalankan
docker-compose -f docker-compose-python.yml up --build

# Migration
docker exec kitchen-service-python python src/database/migrate.py
docker exec inventory-service-python python src/database/migrate.py
docker exec user-service-python python src/database/migrate.py
docker exec order-service-python python src/database/seed.py
```

**Endpoints:**
- Kitchen: http://localhost:4001/graphql
- Inventory: http://localhost:4002/graphql
- User: http://localhost:4003/graphql
- Order: http://localhost:4004/graphql

## 🔄 Perbandingan Implementasi

### Node.js (Apollo Server)

**Framework**: Express.js + Apollo Server
**GraphQL**: Apollo Server dengan SDL (Schema Definition Language)
**Database**: mysql2 (MySQL), mongoose (MongoDB)
**HTTP Client**: axios

**Contoh Schema**:
```javascript
// typeDefs.js
const typeDefs = gql`
  type Query {
    kitchenOrders: [KitchenOrder!]!
  }
`;

// resolvers.js
const resolvers = {
  Query: {
    kitchenOrders: async () => { ... }
  }
};
```

### Python (Strawberry GraphQL)

**Framework**: FastAPI + Strawberry GraphQL
**GraphQL**: Strawberry dengan code-first approach
**Database**: mysql-connector-python (MySQL), motor (MongoDB)
**HTTP Client**: httpx (async)

**Contoh Schema**:
```python
# schema.py
@strawberry.type
class Query:
    @strawberry.field
    def kitchen_orders(self) -> List[KitchenOrder]:
        ...
```

## ✅ Fitur yang Sama

Kedua implementasi memiliki:
- ✅ GraphQL API yang **identik**
- ✅ Query dan Mutation yang **sama**
- ✅ Database schema yang **sama**
- ✅ Integrasi antar service yang **sama**
- ✅ Integrasi dengan Toko Sembako yang **sama**
- ✅ Semua fitur lengkap

## 📊 Perbandingan Detail

| Aspek | Node.js (Apollo) | Python (Strawberry) |
|-------|-----------------|---------------------|
| **Schema Definition** | SDL (String) | Code-first (Classes) |
| **Type Safety** | Runtime | Compile-time (type hints) |
| **Resolvers** | Separate file | Methods dalam class |
| **Async Support** | Native async/await | Native async/await |
| **Playground** | Built-in | Built-in (GraphiQL) |
| **Framework** | Express.js | FastAPI |
| **Performance** | Sangat baik | Sangat baik |

## 🎯 Kapan Menggunakan Masing-masing?

### Gunakan Node.js (Apollo Server) jika:
- ✅ Tim lebih familiar dengan JavaScript/Node.js
- ✅ Butuh ecosystem npm yang besar
- ✅ Prefer SDL untuk schema definition
- ✅ Sudah ada codebase Node.js

### Gunakan Python (Strawberry) jika:
- ✅ Tim lebih familiar dengan Python
- ✅ Butuh type safety yang lebih baik
- ✅ Prefer code-first approach
- ✅ Butuh integrasi dengan library Python
- ✅ Sudah ada codebase Python

## 📝 Catatan Penting

1. **Kedua implementasi bisa berjalan bersamaan** (dengan port berbeda jika perlu)
2. **Database sama** untuk kedua implementasi
3. **GraphQL schema identik** (hanya cara definisinya berbeda)
4. **Query dan mutation sama persis**
5. **Bisa pilih salah satu atau kedua-duanya**

## 🧪 Testing

Kedua implementasi menghasilkan GraphQL API yang sama dan bisa di-test dengan:
- GraphQL Playground
- GraphiQL
- Postman
- Client GraphQL apapun

Query dan mutation tetap sama, hanya implementasi backend yang berbeda.

## 📚 Dokumentasi

- **Node.js**: Lihat file di folder `*-service/` (tanpa `-python`)
- **Python**: Lihat file di folder `*-service-python/`
- **Umum**: Lihat `docs/` untuk dokumentasi umum

