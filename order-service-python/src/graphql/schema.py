import strawberry
from typing import List, Optional
import httpx
import os
from database.connection import get_db
from dotenv import load_dotenv

load_dotenv()

# Service URLs
KITCHEN_SERVICE_URL = os.getenv("KITCHEN_SERVICE_URL", "http://localhost:4001/graphql")
INVENTORY_SERVICE_URL = os.getenv("INVENTORY_SERVICE_URL", "http://localhost:4002/graphql")
USER_SERVICE_URL = os.getenv("USER_SERVICE_URL", "http://localhost:4003/graphql")

async def call_graphql_service(url: str, query: str, variables: dict = None):
    """Helper function to call GraphQL service"""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                url,
                json={"query": query, "variables": variables or {}},
                headers={"Content-Type": "application/json"}
            )
            response.raise_for_status()
            data = response.json()
            
            if "errors" in data:
                raise Exception(data["errors"][0]["message"])
            
            return data.get("data", {})
    except Exception as e:
        print(f"Error calling service at {url}: {str(e)}")
        raise

# Types
@strawberry.type
class IngredientInfo:
    ingredient_id: str
    ingredient_name: str
    quantity: float
    unit: str

@strawberry.type
class Menu:
    id: str
    menu_id: str
    name: str
    description: Optional[str]
    category: str
    price: float
    image: Optional[str]
    ingredients: List[IngredientInfo]
    available: bool
    preparation_time: int
    tags: List[str]
    created_at: str
    updated_at: str

@strawberry.type
class OrderItem:
    menu_id: str
    name: str
    quantity: int
    price: float
    special_instructions: Optional[str]

@strawberry.type
class Order:
    id: str
    order_id: str
    customer_id: Optional[str]
    table_number: Optional[str]
    items: List[OrderItem]
    subtotal: float
    tax: float
    service_charge: float
    discount: float
    loyalty_points_used: float
    loyalty_points_earned: float
    total: float
    payment_method: str
    payment_status: str
    order_status: str
    kitchen_status: Optional[str]
    staff_id: Optional[str]
    notes: Optional[str]
    created_at: str
    updated_at: str
    completed_at: Optional[str]

@strawberry.type
class OrderCreationResult:
    order: Order
    kitchen_order_created: bool
    stock_updated: bool
    loyalty_points_earned: float
    message: str

# Inputs
@strawberry.input
class OrderItemInput:
    menu_id: str
    name: str
    quantity: int
    price: float
    special_instructions: Optional[str] = None

@strawberry.input
class CreateOrderInput:
    order_id: str
    customer_id: Optional[str] = None
    table_number: Optional[str] = None
    items: List[OrderItemInput]
    payment_method: Optional[str] = "cash"
    loyalty_points_used: Optional[float] = 0
    notes: Optional[str] = None

# Query
@strawberry.type
class Query:
    @strawberry.field
    async def menus(self, category: Optional[str] = None, available: Optional[bool] = None) -> List[Menu]:
        """Get all menus"""
        db = get_db()
        if not db:
            return []
        
        query = {}
        if category:
            query["category"] = category
        if available is not None:
            query["available"] = available
        
        menus_data = await db.menus.find(query).sort("name", 1).to_list(length=100)
        
        return [
            Menu(
                id=str(menu["_id"]),
                menu_id=menu.get("menuId", ""),
                name=menu.get("name", ""),
                description=menu.get("description"),
                category=menu.get("category", ""),
                price=float(menu.get("price", 0)),
                image=menu.get("image"),
                ingredients=[
                    IngredientInfo(
                        ingredient_id=ing.get("ingredientId", ""),
                        ingredient_name=ing.get("ingredientName", ""),
                        quantity=float(ing.get("quantity", 0)),
                        unit=ing.get("unit", "")
                    )
                    for ing in menu.get("ingredients", [])
                ],
                available=menu.get("available", True),
                preparation_time=menu.get("preparationTime", 15),
                tags=menu.get("tags", []),
                created_at=menu.get("createdAt", "").isoformat() if menu.get("createdAt") else "",
                updated_at=menu.get("updatedAt", "").isoformat() if menu.get("updatedAt") else ""
            )
            for menu in menus_data
        ]

    @strawberry.field
    async def order_by_order_id(self, order_id: str) -> Optional[Order]:
        """Get order by order ID"""
        db = get_db()
        if not db:
            return None
        
        order_data = await db.orders.find_one({"orderId": order_id})
        
        if not order_data:
            return None
        
        return Order(
            id=str(order_data["_id"]),
            order_id=order_data.get("orderId", ""),
            customer_id=order_data.get("customerId"),
            table_number=order_data.get("tableNumber"),
            items=[
                OrderItem(
                    menu_id=item.get("menuId", ""),
                    name=item.get("name", ""),
                    quantity=item.get("quantity", 0),
                    price=float(item.get("price", 0)),
                    special_instructions=item.get("specialInstructions")
                )
                for item in order_data.get("items", [])
            ],
            subtotal=float(order_data.get("subtotal", 0)),
            tax=float(order_data.get("tax", 0)),
            service_charge=float(order_data.get("serviceCharge", 0)),
            discount=float(order_data.get("discount", 0)),
            loyalty_points_used=float(order_data.get("loyaltyPointsUsed", 0)),
            loyalty_points_earned=float(order_data.get("loyaltyPointsEarned", 0)),
            total=float(order_data.get("total", 0)),
            payment_method=order_data.get("paymentMethod", "cash"),
            payment_status=order_data.get("paymentStatus", "pending"),
            order_status=order_data.get("orderStatus", "pending"),
            kitchen_status=order_data.get("kitchenStatus"),
            staff_id=order_data.get("staffId"),
            notes=order_data.get("notes"),
            created_at=order_data.get("createdAt", "").isoformat() if order_data.get("createdAt") else "",
            updated_at=order_data.get("updatedAt", "").isoformat() if order_data.get("updatedAt") else "",
            completed_at=order_data.get("completedAt").isoformat() if order_data.get("completedAt") else None
        )

# Mutation
@strawberry.type
class Mutation:
    @strawberry.mutation
    async def create_order(self, input: CreateOrderInput) -> OrderCreationResult:
        """Create order with full integration"""
        db = get_db()
        if not db:
            raise Exception("Database not connected")
        
        # Calculate totals
        subtotal = sum(item.price * item.quantity for item in input.items)
        tax = subtotal * 0.1
        service_charge = subtotal * 0.05
        discount = input.loyalty_points_used * 100 if input.loyalty_points_used else 0
        total = subtotal + tax + service_charge - discount
        
        # Create order document
        order_doc = {
            "orderId": input.order_id,
            "customerId": input.customer_id,
            "tableNumber": input.table_number,
            "items": [
                {
                    "menuId": item.menu_id,
                    "name": item.name,
                    "quantity": item.quantity,
                    "price": item.price,
                    "specialInstructions": item.special_instructions
                }
                for item in input.items
            ],
            "subtotal": subtotal,
            "tax": tax,
            "serviceCharge": service_charge,
            "discount": discount,
            "loyaltyPointsUsed": input.loyalty_points_used or 0,
            "loyaltyPointsEarned": 0,
            "total": total,
            "paymentMethod": input.payment_method or "cash",
            "paymentStatus": "pending",
            "orderStatus": "pending",
            "kitchenStatus": "pending",
            "notes": input.notes
        }
        
        result = await db.orders.insert_one(order_doc)
        order_doc["_id"] = result.inserted_id
        
        # Integrate with Kitchen Service
        kitchen_order_created = False
        try:
            kitchen_query = """
                mutation CreateKitchenOrder($input: CreateKitchenOrderInput!) {
                    createKitchenOrder(input: $input) {
                        id
                        orderId
                        status
                    }
                }
            """
            
            await call_graphql_service(KITCHEN_SERVICE_URL, kitchen_query, {
                "input": {
                    "orderId": input.order_id,
                    "tableNumber": input.table_number,
                    "items": [
                        {
                            "menuId": item.menu_id,
                            "name": item.name,
                            "quantity": item.quantity,
                            "specialInstructions": item.special_instructions
                        }
                        for item in input.items
                    ],
                    "priority": 0
                }
            })
            kitchen_order_created = True
            
            # Update order kitchen status
            await db.orders.update_one(
                {"_id": result.inserted_id},
                {"$set": {"kitchenStatus": "pending"}}
            )
        except Exception as e:
            print(f"Error creating kitchen order: {str(e)}")
        
        # Integrate with Inventory Service - reduce stock
        stock_updated = False
        try:
            # Get menu items to check ingredients
            for order_item in input.items:
                menu = await db.menus.find_one({"menuId": order_item.menu_id})
                if menu and menu.get("ingredients"):
                    for ingredient in menu["ingredients"]:
                        reduce_stock_query = """
                            mutation ReduceStock($ingredientId: ID!, $quantity: Float!, $reason: String, $referenceId: String, $referenceType: String) {
                                reduceStock(ingredientId: $ingredientId, quantity: $quantity, reason: $reason, referenceId: $referenceId, referenceType: $referenceType) {
                                    id
                                    quantity
                                }
                            }
                        """
                        
                        await call_graphql_service(INVENTORY_SERVICE_URL, reduce_stock_query, {
                            "ingredientId": ingredient.get("ingredientId", ""),
                            "quantity": ingredient.get("quantity", 0) * order_item.quantity,
                            "reason": f"Order {input.order_id}",
                            "referenceId": input.order_id,
                            "referenceType": "order"
                        })
            stock_updated = True
        except Exception as e:
            print(f"Error updating inventory: {str(e)}")
        
        # Integrate with User Service - earn loyalty points
        loyalty_points_earned = 0.0
        if input.customer_id:
            try:
                # Calculate points (1% of total)
                loyalty_points_earned = float(int(total * 0.01))
                
                earn_points_query = """
                    mutation EarnPoints($customerId: ID!, $points: Float!, $orderId: String, $description: String) {
                        earnPoints(customerId: $customerId, points: $points, orderId: $orderId, description: $description) {
                            id
                            points
                        }
                    }
                """
                
                await call_graphql_service(USER_SERVICE_URL, earn_points_query, {
                    "customerId": input.customer_id,
                    "points": loyalty_points_earned,
                    "orderId": input.order_id,
                    "description": f"Points earned from order {input.order_id}"
                })
                
                # Update order
                await db.orders.update_one(
                    {"_id": result.inserted_id},
                    {"$set": {"loyaltyPointsEarned": loyalty_points_earned}}
                )
            except Exception as e:
                print(f"Error earning loyalty points: {str(e)}")
        
        # Build response
        order_obj = Order(
            id=str(order_doc["_id"]),
            order_id=order_doc["orderId"],
            customer_id=order_doc.get("customerId"),
            table_number=order_doc.get("tableNumber"),
            items=[
                OrderItem(
                    menu_id=item.get("menuId", ""),
                    name=item.get("name", ""),
                    quantity=item.get("quantity", 0),
                    price=float(item.get("price", 0)),
                    special_instructions=item.get("specialInstructions")
                )
                for item in order_doc.get("items", [])
            ],
            subtotal=order_doc["subtotal"],
            tax=order_doc["tax"],
            service_charge=order_doc["serviceCharge"],
            discount=order_doc["discount"],
            loyalty_points_used=order_doc["loyaltyPointsUsed"],
            loyalty_points_earned=loyalty_points_earned,
            total=order_doc["total"],
            payment_method=order_doc["paymentMethod"],
            payment_status=order_doc["paymentStatus"],
            order_status=order_doc["orderStatus"],
            kitchen_status=order_doc.get("kitchenStatus"),
            staff_id=order_doc.get("staffId"),
            notes=order_doc.get("notes"),
            created_at="",
            updated_at="",
            completed_at=None
        )
        
        return OrderCreationResult(
            order=order_obj,
            kitchen_order_created=kitchen_order_created,
            stock_updated=stock_updated,
            loyalty_points_earned=loyalty_points_earned,
            message="Order created successfully"
        )

