# Integrasi Lintas Kelompok - Anugerah Resto & Toko Sembako

Dokumentasi integrasi antara sistem Anugerah Resto dengan sistem Toko Sembako (kelompok lain).

## Overview

**Anugerah Resto** (Kelompok Kita):
- Inventory Service mengkonsumsi API dari Toko Sembako untuk membeli bahan baku (sayur)

**Toko Sembako** (Kelompok Lain):
- Product Service (port 4001) - Data sayur
- Inventory Service (port 4000) - Stok produk
- Order Service (port 4002) - Pesanan

## Arsitektur Integrasi

```
┌─────────────────────────────────────────────────────────┐
│              Toko Sembako (Kelompok Lain)                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │ Product      │  │ Inventory    │  │ Order        │   │
│  │ Service      │  │ Service      │  │ Service      │   │
│  │ :4001        │  │ :4000        │  │ :4002        │   │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘   │
│         │                  │                  │            │
│         └──────────────────┴──────────────────┘            │
│                        GraphQL API                          │
└────────────────────────────┬───────────────────────────────┘
                              │
                              │ HTTP/GraphQL
                              │
┌─────────────────────────────▼───────────────────────────────┐
│         Anugerah Resto (Kelompok Kita)                       │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         Inventory Service (:4002)                   │   │
│  │  - Mengkonsumsi API Toko Sembako                     │   │
│  │  - Membeli bahan baku (sayur)                        │   │
│  │  - Sync stock dari Toko Sembako                     │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

## API yang Dikonsumsi dari Toko Sembako

### 1. Product Service (Port 4001)

#### Get Products (Sayur)
```graphql
query GetProducts($category: String) {
  products(category: $category) {
    id
    name
    category
    price
    unit
    available
    description
  }
}
```

#### Get Product by ID
```graphql
query GetProduct($id: ID!) {
  product(id: $id) {
    id
    name
    category
    price
    unit
    available
    description
  }
}
```

### 2. Inventory Service (Port 4000)

#### Check Stock
```graphql
query CheckStock($productId: ID!, $quantity: Float!) {
  checkStock(productId: $productId, quantity: $quantity) {
    available
    currentStock
    requestedQuantity
    message
  }
}
```

### 3. Order Service (Port 4002)

#### Create Order
```graphql
mutation CreateOrder($input: CreateOrderInput!) {
  createOrder(input: $input) {
    id
    orderId
    status
    total
    items {
      productId
      name
      quantity
      price
    }
    createdAt
  }
}
```

#### Get Order Status
```graphql
query GetOrder($orderId: String!) {
  orderByOrderId(orderId: $orderId) {
    id
    orderId
    status
    items {
      productId
      name
      quantity
    }
  }
}
```

## API yang Disediakan untuk Kelompok Lain

### Inventory Service (Port 4002)

#### Check Stock (untuk Order Service)
```graphql
query CheckStock($ingredientId: ID!, $quantity: Float!) {
  checkStock(ingredientId: $ingredientId, quantity: $quantity) {
    available
    currentStock
    requestedQuantity
    message
  }
}
```

#### Reduce Stock (untuk Order Service)
```graphql
mutation ReduceStock($ingredientId: ID!, $quantity: Float!, $reason: String, $referenceId: String, $referenceType: String) {
  reduceStock(ingredientId: $ingredientId, quantity: $quantity, reason: $reason, referenceId: $referenceId, referenceType: $referenceType) {
    id
    quantity
    movementType
  }
}
```

#### Get Ingredients
```graphql
query GetIngredients($category: String, $status: IngredientStatus) {
  ingredients(category: $category, status: $status) {
    id
    name
    unit
    currentStock
    minStockLevel
    status
    costPerUnit
  }
}
```

## Implementasi di Inventory Service

### 1. Toko Sembako Client

File: `inventory-service/src/services/tokoSembakoClient.js`

Client ini menghandle semua komunikasi dengan API Toko Sembako.

**Fungsi-fungsi:**
- `getProductsFromTokoSembako(category)` - Get semua produk/sayur
- `getProductByIdFromTokoSembako(productId)` - Get detail produk
- `checkStockFromTokoSembako(productId, quantity)` - Check stok
- `createOrderAtTokoSembako(orderInput)` - Buat order
- `getOrderStatusFromTokoSembako(orderId)` - Get status order

### 2. GraphQL Queries & Mutations

#### Query: Get Products from Toko Sembako
```graphql
query {
  tokoSembakoProducts(category: "Sayur") {
    id
    name
    category
    price
    unit
    available
  }
}
```

#### Query: Check Stock from Toko Sembako
```graphql
query {
  checkTokoSembakoStock(productId: "1", quantity: 10) {
    available
    currentStock
    requestedQuantity
    message
  }
}
```

#### Mutation: Purchase from Toko Sembako
```graphql
mutation {
  purchaseFromTokoSembako(input: {
    orderNumber: "PO-TS-001"
    items: [
      {
        productId: "1"
        quantity: 10
      }
      {
        productId: "2"
        quantity: 5
      }
    ]
    notes: "Pembelian sayur untuk restoran"
  }) {
    success
    message
    purchaseOrder {
      id
      orderNumber
      totalAmount
      status
    }
    tokoSembakoOrder {
      orderId
      status
      total
    }
    stockAdded
  }
}
```

#### Mutation: Sync Stock from Toko Sembako
```graphql
mutation {
  syncStockFromTokoSembako(productId: "1", quantity: 20) {
    id
    quantity
    movementType
    reason
    createdAt
  }
}
```

## Alur Pembelian dari Toko Sembako

1. **Browse Products** → Query `tokoSembakoProducts` untuk melihat produk yang tersedia
2. **Check Stock** → Query `checkTokoSembakoStock` untuk memastikan stok tersedia
3. **Create Purchase** → Mutation `purchaseFromTokoSembako` yang akan:
   - Check stock di Toko Sembako
   - Create order di Toko Sembako Order Service
   - Create purchase order di database lokal
   - Auto-create ingredients jika belum ada
   - Add stock ke inventory
   - Create stock movement record

## Configuration

### Environment Variables

Di `docker-compose.yml` atau `.env`:

```env
# Toko Sembako Service URLs
TOKO_SEMBAKO_PRODUCT_URL=http://host.docker.internal:4001/graphql
TOKO_SEMBAKO_INVENTORY_URL=http://host.docker.internal:4000/graphql
TOKO_SEMBAKO_ORDER_URL=http://host.docker.internal:4002/graphql
```

**Note**: 
- `host.docker.internal` digunakan untuk akses service di host machine dari dalam Docker container
- Jika semua service dalam Docker network yang sama, gunakan service names
- Untuk development lokal, gunakan `localhost`

## Testing Integrasi

### Test 1: Get Products from Toko Sembako

```graphql
# Di Inventory Service (http://localhost:4002/graphql)
query {
  tokoSembakoProducts {
    id
    name
    price
    unit
    available
  }
}
```

### Test 2: Purchase from Toko Sembako

```graphql
# Di Inventory Service
mutation {
  purchaseFromTokoSembako(input: {
    orderNumber: "PO-TS-001"
    items: [
      {
        productId: "1"
        quantity: 10
      }
    ]
  }) {
    success
    message
    purchaseOrder {
      orderNumber
      totalAmount
    }
    tokoSembakoOrder {
      orderId
      status
    }
  }
}
```

### Test 3: Verify Stock Added

```graphql
# Di Inventory Service
query {
  ingredients(category: "Vegetable") {
    name
    currentStock
    supplier {
      name
    }
  }
}
```

## Error Handling

1. **Service Unavailable**: Jika Toko Sembako service tidak tersedia, error akan di-throw dengan message yang jelas
2. **Stock Not Available**: Purchase akan gagal jika stock tidak tersedia
3. **Product Not Found**: Error jika product ID tidak ditemukan
4. **Transaction Rollback**: Jika ada error, semua perubahan di database akan di-rollback

## Best Practices

1. **Idempotency**: Gunakan orderNumber yang unique untuk mencegah duplicate orders
2. **Retry Logic**: Implement retry untuk transient errors (opsional)
3. **Logging**: Log semua inter-service calls untuk debugging
4. **Timeout**: Set timeout yang reasonable (default: 10 seconds)
5. **Validation**: Validate semua input sebelum call external API

## Troubleshooting

### Problem: Cannot connect to Toko Sembako services

**Solution**:
1. Pastikan Toko Sembako services berjalan
2. Check URL di environment variables
3. Jika dalam Docker, pastikan network configuration benar
4. Test connectivity: `curl http://localhost:4001/graphql`

### Problem: CORS Error

**Solution**:
- Pastikan Toko Sembako services mengizinkan request dari origin kita
- Atau gunakan proxy/gateway

### Problem: Timeout

**Solution**:
- Increase timeout di `tokoSembakoClient.js`
- Check network latency
- Optimize queries

## Next Steps

1. Add authentication jika diperlukan
2. Implement rate limiting
3. Add caching untuk frequently accessed data
4. Setup monitoring untuk track API calls
5. Add webhook untuk order status updates (opsional)

