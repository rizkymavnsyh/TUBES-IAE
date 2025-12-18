# Implementation Guide - Dual Language Support

Project ini mendukung **dua implementasi** untuk setiap service:
1. **Node.js dengan Apollo Server** (GraphQL)
2. **Python dengan Strawberry GraphQL**

## 📁 Struktur Project

```
anugerah-resto/
├── kitchen-service/              # Node.js Implementation
│   ├── src/
│   │   ├── index.js
│   │   ├── database/
│   │   └── graphql/
│   │       ├── typeDefs.js      # Apollo Server SDL
│   │       └── resolvers.js
│   ├── package.json
│   └── Dockerfile
│
├── kitchen-service-python/       # Python Implementation
│   ├── src/
│   │   ├── main.py
│   │   ├── database/
│   │   └── graphql/
│   │       └── schema.py        # Strawberry GraphQL
│   ├── requirements.txt
│   └── Dockerfile
│
├── inventory-service/            # Node.js
├── inventory-service-python/    # Python
├── user-service/                # Node.js
├── user-service-python/         # Python
├── order-service/               # Node.js
└── order-service-python/        # Python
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

### Option 2: Python Implementation (Strawberry GraphQL)

```bash
# Build dan jalankan
docker-compose-python.yml up --build

# Migration
docker exec kitchen-service-python python src/database/migrate.py
docker exec inventory-service-python python src/database/migrate.py
docker exec user-service-python python src/database/migrate.py
docker exec order-service-python python src/database/seed.py
```

## 🔄 Perbandingan Implementasi

### Node.js (Apollo Server)

**Framework**: Express.js + Apollo Server
**GraphQL**: Apollo Server dengan SDL (Schema Definition Language)
**Database**: mysql2 (MySQL), mongoose (MongoDB)

**Contoh**:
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

**Contoh**:
```python
# schema.py
@strawberry.type
class Query:
    @strawberry.field
    def kitchen_orders(self) -> List[KitchenOrder]:
        ...
```

## 📊 Endpoints

Kedua implementasi menghasilkan GraphQL API yang **sama**:

- **Node.js**: http://localhost:4001/graphql
- **Python**: http://localhost:4001/graphql (port sama, tapi service berbeda)

## ✅ Fitur yang Sama

Kedua implementasi memiliki:
- ✅ GraphQL API yang identik
- ✅ Query dan Mutation yang sama
- ✅ Database schema yang sama
- ✅ Integrasi antar service yang sama
- ✅ Integrasi dengan Toko Sembako

## 🎯 Kapan Menggunakan Masing-masing?

### Gunakan Node.js (Apollo Server) jika:
- Tim lebih familiar dengan JavaScript/Node.js
- Butuh ecosystem npm yang besar
- Prefer SDL untuk schema definition

### Gunakan Python (Strawberry) jika:
- Tim lebih familiar dengan Python
- Butuh type safety yang lebih baik
- Prefer code-first approach
- Butuh integrasi dengan library Python

## 📝 Catatan

- Kedua implementasi **bisa berjalan bersamaan** (dengan port berbeda)
- Database **sama** untuk kedua implementasi
- GraphQL schema **identik** (hanya cara definisinya berbeda)
- Query dan mutation **sama persis**

