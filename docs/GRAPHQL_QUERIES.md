# GraphQL Queries & Mutations Examples

Kumpulan contoh query dan mutation untuk setiap service.

## Kitchen Service (Port 4001)

### Queries

```graphql
# Get all kitchen orders
query GetKitchenOrders {
  kitchenOrders {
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
    createdAt
  }
}

# Get orders by status
query GetPendingOrders {
  kitchenOrders(status: pending) {
    orderId
    tableNumber
    items {
      name
      quantity
    }
  }
}

# Get all chefs
query GetChefs {
  chefs {
    id
    name
    specialization
    status
    currentOrders
  }
}
```

### Mutations

```graphql
# Create kitchen order
mutation CreateKitchenOrder {
  createKitchenOrder(input: {
    orderId: "ORD001"
    tableNumber: "T01"
    items: [
      {
        menuId: "MENU001"
        name: "Nasi Goreng Spesial"
        quantity: 2
      }
    ]
    priority: 0
  }) {
    id
    orderId
    status
  }
}

# Assign chef to order
mutation AssignChef {
  assignChef(orderId: "1", chefId: "1") {
    id
    chef {
      name
    }
    status
  }
}

# Update order status
mutation UpdateOrderStatus {
  updateOrderStatus(id: "1", status: ready) {
    id
    status
  }
}

# Complete order
mutation CompleteOrder {
  completeOrder(orderId: "1") {
    id
    status
  }
}
```

## Inventory Service (Port 4002)

### Queries

```graphql
# Get all ingredients
query GetIngredients {
  ingredients {
    id
    name
    unit
    currentStock
    minStockLevel
    status
    supplier {
      name
    }
  }
}

# Get low stock ingredients
query GetLowStock {
  lowStockIngredients {
    name
    currentStock
    minStockLevel
    status
  }
}

# Check stock availability
query CheckStock {
  checkStock(ingredientId: "1", quantity: 10) {
    available
    currentStock
    requestedQuantity
    message
  }
}

# Get suppliers
query GetSuppliers {
  suppliers {
    id
    name
    contactPerson
    email
    phone
  }
}
```

### Mutations

```graphql
# Add stock
mutation AddStock {
  addStock(ingredientId: "1", quantity: 50, reason: "Restock") {
    id
    quantity
    movementType
  }
}

# Reduce stock
mutation ReduceStock {
  reduceStock(
    ingredientId: "1"
    quantity: 10
    reason: "Order ORD001"
    referenceId: "ORD001"
    referenceType: "order"
  ) {
    id
    quantity
  }
}

# Create purchase order
mutation CreatePurchaseOrder {
  createPurchaseOrder(input: {
    supplierId: "1"
    orderNumber: "PO001"
    items: [
      {
        ingredientId: "1"
        quantity: 100
        unitPrice: 12000
      }
    ]
  }) {
    id
    orderNumber
    totalAmount
    status
  }
}
```

## User Service (Port 4003)

### Queries

```graphql
# Get all customers
query GetCustomers {
  customers {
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

# Get customer by ID
query GetCustomer {
  customer(id: "1") {
    customerId
    name
    loyalty {
      totalPoints
      tier
      transactions {
        transactionType
        points
        createdAt
      }
    }
  }
}

# Get all staff
query GetStaff {
  staff {
    id
    employeeId
    name
    role
    department
    status
  }
}

# Get top customers by points
query GetTopCustomers {
  topCustomersByPoints(limit: 10) {
    customer {
      name
    }
    totalPoints
    tier
  }
}
```

### Mutations

```graphql
# Create customer
mutation CreateCustomer {
  createCustomer(input: {
    customerId: "CUST004"
    name: "Pak Budi"
    email: "budi@email.com"
    phone: "081444444444"
  }) {
    id
    customerId
    name
  }
}

# Enroll customer in loyalty program
mutation EnrollLoyalty {
  enrollCustomerInLoyalty(customerId: "1", loyaltyProgramId: "1") {
    id
    totalPoints
    tier
  }
}

# Earn loyalty points
mutation EarnPoints {
  earnPoints(
    customerId: "1"
    points: 50
    orderId: "ORD001"
    description: "Points from order ORD001"
  ) {
    id
    points
    transactionType
  }
}

# Redeem loyalty points
mutation RedeemPoints {
  redeemPoints(
    customerId: "1"
    points: 100
    description: "Redeem for discount"
  ) {
    id
    points
  }
}

# Staff login
mutation LoginStaff {
  loginStaff(employeeId: "EMP001", password: "password123") {
    token
    staff {
      name
      role
    }
    message
  }
}
```

## Order Service (Port 4004)

### Queries

```graphql
# Get all menus
query GetMenus {
  menus {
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

# Get menus by category
query GetMenusByCategory {
  menus(category: "Main Course") {
    name
    price
    available
  }
}

# Get all orders
query GetOrders {
  orders {
    id
    orderId
    tableNumber
    total
    orderStatus
    paymentStatus
    createdAt
  }
}

# Get order by ID
query GetOrder {
  orderByOrderId(orderId: "ORD001") {
    orderId
    items {
      name
      quantity
      price
    }
    total
    orderStatus
    kitchenStatus
  }
}

# Check menu stock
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

### Mutations

```graphql
# Create cart
mutation CreateCart {
  createCart(input: {
    cartId: "CART001"
    customerId: "1"
    tableNumber: "T01"
  }) {
    id
    cartId
    total
  }
}

# Add item to cart
mutation AddToCart {
  addItemToCart(
    cartId: "CART001"
    item: {
      menuId: "MENU001"
      name: "Nasi Goreng Spesial"
      quantity: 2
      price: 25000
    }
  ) {
    id
    items {
      name
      quantity
    }
    total
  }
}

# Create order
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

# Create order from cart
mutation CreateOrderFromCart {
  createOrderFromCart(
    cartId: "CART001"
    input: {
      orderId: "ORD002"
      paymentMethod: cash
    }
  ) {
    order {
      orderId
      total
    }
    kitchenOrderCreated
    stockUpdated
    loyaltyPointsEarned
  }
}

# Update order status
mutation UpdateOrderStatus {
  updateOrderStatus(orderId: "ORD001", status: completed) {
    orderId
    orderStatus
  }
}

# Send to kitchen
mutation SendToKitchen {
  sendToKitchen(orderId: "ORD001") {
    orderId
    kitchenStatus
    orderStatus
  }
}
```

## Complex Queries (Cross-Service)

### Get Order dengan Detail Lengkap

```graphql
# Query di Order Service
query GetOrderDetails {
  orderByOrderId(orderId: "ORD001") {
    orderId
    customerId
    total
    items {
      name
      quantity
    }
    orderStatus
    kitchenStatus
  }
}

# Lalu query di Kitchen Service untuk detail kitchen
query GetKitchenOrder {
  kitchenOrderByOrderId(orderId: "ORD001") {
    status
    chef {
      name
    }
    estimatedTime
  }
}

# Query di User Service untuk customer info
query GetCustomerInfo {
  customer(id: "1") {
    name
    loyalty {
      totalPoints
      tier
    }
  }
}
```

