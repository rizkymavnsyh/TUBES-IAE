# API Documentation untuk Kelompok Lain

Dokumentasi API yang disediakan oleh Anugerah Resto untuk dikonsumsi oleh kelompok lain.

## Base URLs

- **Kitchen Service**: http://localhost:4001/graphql
- **Inventory Service**: http://localhost:4002/graphql
- **User Service**: http://localhost:4003/graphql
- **Order Service**: http://localhost:4004/graphql

## Inventory Service API (Port 4002)

### Queries

#### 1. Get Ingredients
Mendapatkan daftar bahan baku yang tersedia.

```graphql
query GetIngredients($category: String, $status: IngredientStatus) {
  ingredients(category: $category, status: $status) {
    id
    name
    unit
    category
    currentStock
    minStockLevel
    costPerUnit
    status
    supplier {
      name
      contactPerson
    }
  }
}
```

**Variables:**
```json
{
  "category": "Vegetable",  // Optional
  "status": "active"         // Optional: active, inactive, out_of_stock
}
```

**Response:**
```json
{
  "data": {
    "ingredients": [
      {
        "id": "1",
        "name": "Sayuran Mix",
        "unit": "kg",
        "category": "Vegetable",
        "currentStock": 20,
        "minStockLevel": 10,
        "costPerUnit": 15000,
        "status": "active",
        "supplier": {
          "name": "PT Bahan Baku Sejahtera"
        }
      }
    ]
  }
}
```

#### 2. Get Ingredient by ID
Mendapatkan detail bahan baku berdasarkan ID.

```graphql
query GetIngredient($id: ID!) {
  ingredient(id: $id) {
    id
    name
    unit
    currentStock
    minStockLevel
    costPerUnit
    status
  }
}
```

#### 3. Check Stock Availability
Mengecek ketersediaan stok untuk bahan baku tertentu.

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

**Variables:**
```json
{
  "ingredientId": "1",
  "quantity": 10
}
```

**Response:**
```json
{
  "data": {
    "checkStock": {
      "available": true,
      "currentStock": 20,
      "requestedQuantity": 10,
      "message": "Stock tersedia: 20 kg"
    }
  }
}
```

#### 4. Get Low Stock Ingredients
Mendapatkan daftar bahan baku yang stoknya rendah.

```graphql
query GetLowStock {
  lowStockIngredients {
    id
    name
    currentStock
    minStockLevel
    status
  }
}
```

### Mutations

#### 1. Reduce Stock
Mengurangi stok bahan baku (digunakan saat ada order/penggunaan).

```graphql
mutation ReduceStock($ingredientId: ID!, $quantity: Float!, $reason: String, $referenceId: String, $referenceType: String) {
  reduceStock(
    ingredientId: $ingredientId
    quantity: $quantity
    reason: $reason
    referenceId: $referenceId
    referenceType: $referenceType
  ) {
    id
    quantity
    movementType
    reason
    createdAt
  }
}
```

**Variables:**
```json
{
  "ingredientId": "1",
  "quantity": 5,
  "reason": "Order ORD001",
  "referenceId": "ORD001",
  "referenceType": "order"
}
```

**Response:**
```json
{
  "data": {
    "reduceStock": {
      "id": "10",
      "quantity": 5,
      "movementType": "out",
      "reason": "Order ORD001",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

#### 2. Add Stock
Menambahkan stok bahan baku.

```graphql
mutation AddStock($ingredientId: ID!, $quantity: Float!, $reason: String) {
  addStock(ingredientId: $ingredientId, quantity: $quantity, reason: $reason) {
    id
    quantity
    movementType
    createdAt
  }
}
```

## Order Service API (Port 4004)

### Queries

#### 1. Get Menus
Mendapatkan daftar menu yang tersedia.

```graphql
query GetMenus($category: String, $available: Boolean) {
  menus(category: $category, available: $available) {
    id
    menuId
    name
    category
    price
    available
    ingredients {
      ingredientName
      quantity
      unit
    }
  }
}
```

#### 2. Get Order
Mendapatkan detail order berdasarkan orderId.

```graphql
query GetOrder($orderId: String!) {
  orderByOrderId(orderId: $orderId) {
    orderId
    tableNumber
    total
    orderStatus
    paymentStatus
    items {
      name
      quantity
      price
    }
    createdAt
  }
}
```

### Mutations

#### 1. Create Order
Membuat order baru (akan terintegrasi dengan Kitchen, Inventory, dan User Service).

```graphql
mutation CreateOrder($input: CreateOrderInput!) {
  createOrder(input: $input) {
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

**Variables:**
```json
{
  "input": {
    "orderId": "ORD001",
    "customerId": "1",
    "tableNumber": "T01",
    "items": [
      {
        "menuId": "MENU001",
        "name": "Nasi Goreng Spesial",
        "quantity": 2,
        "price": 25000
      }
    ],
    "paymentMethod": "cash"
  }
}
```

## Kitchen Service API (Port 4001)

### Queries

#### 1. Get Kitchen Orders
Mendapatkan daftar pesanan dapur.

```graphql
query GetKitchenOrders($status: OrderStatus) {
  kitchenOrders(status: $status) {
    id
    orderId
    tableNumber
    status
    items {
      name
      quantity
    }
    chef {
      name
      specialization
    }
    estimatedTime
  }
}
```

#### 2. Get Order by Order ID
Mendapatkan detail pesanan dapur berdasarkan orderId.

```graphql
query GetKitchenOrder($orderId: String!) {
  kitchenOrderByOrderId(orderId: $orderId) {
    id
    orderId
    status
    items {
      name
      quantity
    }
    chef {
      name
    }
  }
}
```

### Mutations

#### 1. Create Kitchen Order
Membuat pesanan di dapur.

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

#### 2. Update Order Status
Update status pesanan dapur.

```graphql
mutation UpdateOrderStatus($id: ID!, $status: OrderStatus!) {
  updateOrderStatus(id: $id, status: $status) {
    id
    status
  }
}
```

## User Service API (Port 4003)

### Queries

#### 1. Get Customer
Mendapatkan data customer.

```graphql
query GetCustomer($id: ID!) {
  customer(id: $id) {
    id
    customerId
    name
    email
    phone
    loyalty {
      totalPoints
      availablePoints
      tier
    }
  }
}
```

#### 2. Get Customer Loyalty
Mendapatkan data loyalty customer.

```graphql
query GetCustomerLoyalty($customerId: ID!) {
  customerLoyalty(customerId: $customerId) {
    totalPoints
    availablePoints
    tier
    transactions {
      transactionType
      points
      createdAt
    }
  }
}
```

### Mutations

#### 1. Earn Loyalty Points
Menambahkan loyalty points untuk customer.

```graphql
mutation EarnPoints($customerId: ID!, $points: Float!, $orderId: String, $description: String) {
  earnPoints(customerId: $customerId, points: $points, orderId: $orderId, description: $description) {
    id
    points
    transactionType
    createdAt
  }
}
```

## Error Handling

Semua API mengembalikan error dalam format GraphQL standard:

```json
{
  "errors": [
    {
      "message": "Error message here",
      "extensions": {
        "code": "ERROR_CODE"
      }
    }
  ]
}
```

## Authentication (Jika Diperlukan)

Jika authentication diperlukan di masa depan, gunakan header:

```
Authorization: Bearer <token>
```

## Rate Limiting

Saat ini tidak ada rate limiting. Untuk production, pertimbangkan untuk menambahkan rate limiting.

## Testing

Gunakan GraphQL Playground untuk testing:
- http://localhost:4001/graphql (Kitchen)
- http://localhost:4002/graphql (Inventory)
- http://localhost:4003/graphql (User)
- http://localhost:4004/graphql (Order)

## Support

Untuk pertanyaan atau masalah, hubungi tim Anugerah Resto.

