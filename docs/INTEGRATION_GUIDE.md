# Integration Guide - Anugerah Resto

Panduan integrasi antar microservices dalam sistem Anugerah Resto.

## Overview

Sistem Anugerah Resto menggunakan arsitektur microservices dengan GraphQL sebagai API layer. Setiap service berkomunikasi melalui GraphQL endpoints.

## Service Endpoints

- **Kitchen Service**: http://localhost:4001/graphql
- **Inventory Service**: http://localhost:4002/graphql
- **User Service**: http://localhost:4003/graphql
- **Order Service**: http://localhost:4004/graphql

## Integrasi Antar Service

### 1. Order Service → Kitchen Service

Order Service mengirim pesanan ke Kitchen Service saat order dibuat.

**Query dari Order Service:**
```graphql
mutation CreateKitchenOrder($input: CreateKitchenOrderInput!) {
  createKitchenOrder(input: $input) {
    id
    orderId
    status
  }
}
```

**Variables:**
```json
{
  "input": {
    "orderId": "ORD001",
    "tableNumber": "T01",
    "items": [
      {
        "menuId": "MENU001",
        "name": "Nasi Goreng Spesial",
        "quantity": 2
      }
    ],
    "priority": 0
  }
}
```

### 2. Order Service → Inventory Service

Order Service mengurangi stok bahan saat order dibuat.

**Query dari Order Service:**
```graphql
mutation ReduceStock($ingredientId: ID!, $quantity: Float!, $reason: String, $referenceId: String, $referenceType: String) {
  reduceStock(ingredientId: $ingredientId, quantity: $quantity, reason: $reason, referenceId: $referenceId, referenceType: $referenceType) {
    id
    quantity
  }
}
```

**Check Stock:**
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

### 3. Order Service → User Service

Order Service mengelola loyalty points untuk customer.

**Earn Points:**
```graphql
mutation EarnPoints($customerId: ID!, $points: Float!, $orderId: String, $description: String) {
  earnPoints(customerId: $customerId, points: $points, orderId: $orderId, description: $description) {
    id
    points
  }
}
```

**Get Customer Loyalty:**
```graphql
query GetCustomerLoyalty($customerId: ID!) {
  customerLoyalty(customerId: $customerId) {
    totalPoints
    availablePoints
    tier
  }
}
```

### 4. Kitchen Service → Order Service

Kitchen Service dapat mengambil detail order dari Order Service (opsional, bisa diimplementasikan).

## Contoh Alur Integrasi Lengkap

### Alur Membuat Order

1. **Customer memilih menu** → Order Service (Menu Query)
2. **Check stock** → Order Service → Inventory Service
3. **Create order** → Order Service
4. **Send to kitchen** → Order Service → Kitchen Service
5. **Reduce stock** → Order Service → Inventory Service
6. **Earn loyalty points** → Order Service → User Service (jika ada customerId)

### Alur Update Order Status

1. **Kitchen completes order** → Kitchen Service
2. **Update order status** → Order Service
3. **Order completed** → Semua service terupdate

## Testing Integrasi

### Test 1: Create Order dengan Integrasi Penuh

```graphql
# Di Order Service (http://localhost:4004/graphql)
mutation CreateOrder {
  createOrder(input: {
    orderId: "ORD001"
    customerId: "1"
    tableNumber: "T01"
    items: [
      {
        menuId: "MENU001"
        name: "Nasi Goreng Spesial"
        quantity: 2
        price: 25000
      }
    ]
    paymentMethod: cash
  }) {
    order {
      orderId
      total
      orderStatus
    }
    kitchenOrderCreated
    stockUpdated
    loyaltyPointsEarned
    message
  }
}
```

### Test 2: Check Stock Sebelum Order

```graphql
# Di Order Service
query CheckMenuStock {
  checkMenuStock(menuId: "MENU001", quantity: 2) {
    available
    ingredientName
    required
    available
    message
  }
}
```

### Test 3: Get Kitchen Orders

```graphql
# Di Kitchen Service (http://localhost:4001/graphql)
query GetKitchenOrders {
  kitchenOrders(status: pending) {
    orderId
    tableNumber
    status
    items {
      name
      quantity
    }
  }
}
```

## Error Handling

Setiap service harus menangani error dengan baik:

1. **Service Unavailable**: Jika service lain tidak tersedia, order tetap bisa dibuat dengan flag `kitchenOrderCreated: false`
2. **Stock Insufficient**: Order tidak bisa dibuat jika stock tidak cukup
3. **Invalid Customer**: Loyalty points tidak diberikan jika customer tidak valid

## Best Practices

1. **Idempotency**: Gunakan orderId yang unique untuk mencegah duplicate
2. **Retry Logic**: Implement retry untuk transient errors
3. **Logging**: Log semua inter-service calls untuk debugging
4. **Timeout**: Set timeout yang reasonable untuk service calls
5. **Circuit Breaker**: Pertimbangkan circuit breaker pattern untuk production

