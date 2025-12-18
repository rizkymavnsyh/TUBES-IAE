import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import strawberry
from strawberry.fastapi import GraphQLRouter
from dotenv import load_dotenv
from database.connection import get_db_connection
from graphql.schema import Query, Mutation

load_dotenv()

app = FastAPI(title="Inventory Service (Python)", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# GraphQL schema
schema = strawberry.Schema(query=Query, mutation=Mutation)

# GraphQL router
graphql_app = GraphQLRouter(schema=schema)
app.include_router(graphql_app, prefix="/graphql")

@app.on_event("startup")
async def startup_event():
    """Test database connection on startup"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT 1")
        cursor.close()
        conn.close()
        print("✅ Inventory Service (Python): MySQL database connected")
    except Exception as e:
        print(f"❌ Error connecting to database: {e}")
        raise

@app.get("/")
async def root():
    return {
        "service": "Inventory Service",
        "language": "Python",
        "graphql_library": "Strawberry GraphQL",
        "status": "running",
        "graphql": "/graphql"
    }

@app.get("/health")
async def health():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=4002)

