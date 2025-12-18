const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const typeDefs = require('./graphql/typeDefs');
const resolvers = require('./graphql/resolvers');
const db = require('./database/connection');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 4004;

// Initialize Apollo Server
const server = new ApolloServer({
  typeDefs,
  resolvers,
  context: ({ req }) => ({
    db,
    req
  }),
  introspection: true,
  playground: true
});

async function startServer() {
  try {
    // Wait for MongoDB connection
    if (db.connection.readyState === 0) {
      await new Promise((resolve, reject) => {
        db.connection.once('connected', resolve);
        db.connection.once('error', reject);
        setTimeout(() => reject(new Error('MongoDB connection timeout')), 10000);
      });
    }
    console.log('✅ Order Service (Node.js/Apollo): MongoDB database connected');

    // Start Apollo Server
    await server.start();
    server.applyMiddleware({ app, path: '/graphql' });

    app.listen(PORT, () => {
      console.log(`🚀 Order Service (Node.js/Apollo) running on http://localhost:${PORT}`);
      console.log(`📊 GraphQL Playground: http://localhost:${PORT}/graphql`);
    });
  } catch (error) {
    console.error('❌ Error starting Order Service:', error);
    process.exit(1);
  }
}

startServer();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  await db.connection.close();
  process.exit(0);
});

