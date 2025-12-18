import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://admin:adminpassword@order-db:27017/order_db?authSource=admin")

client = None
db = None

async def init_db():
    """Initialize MongoDB connection"""
    global client, db
    client = AsyncIOMotorClient(MONGO_URI)
    db = client.get_database("order_db")
    # Test connection
    await client.admin.command('ping')
    return db

def get_db():
    """Get database instance"""
    return db

