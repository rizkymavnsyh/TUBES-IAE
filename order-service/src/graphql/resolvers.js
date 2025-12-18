const axios = require('axios');
const Menu = require('../database/models/Menu');
const Cart = require('../database/models/Cart');
const Order = require('../database/models/Order');

// Service URLs from environment
const KITCHEN_SERVICE_URL = process.env.KITCHEN_SERVICE_URL || 'http://localhost:4001/graphql';
const INVENTORY_SERVICE_URL = process.env.INVENTORY_SERVICE_URL || 'http://localhost:4002/graphql';
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:4003/graphql';

// Helper function to call GraphQL service
async function callGraphQLService(url, query, variables = {}) {
  try {
    const response = await axios.post(url, {
      query,
      variables
    });
    if (response.data.errors) {
      throw new Error(response.data.errors[0].message);
    }
    return response.data.data;
  } catch (error) {
    console.error(`Error calling service at ${url}:`, error.message);
    throw error;
  }
}

const resolvers = {
  Query: {
    menus: async (parent, { category, available }) => {
      try {
        const query = {};
        if (category) query.category = category;
        if (available !== undefined) query.available = available;

        const menus = await Menu.find(query).sort({ name: 1 });
        return menus.map(menu => ({
          ...menu.toObject(),
          id: menu._id.toString()
        }));
      } catch (error) {
        throw new Error(`Error fetching menus: ${error.message}`);
      }
    },

    menu: async (parent, { id }) => {
      try {
        const menu = await Menu.findById(id);
        if (!menu) {
          throw new Error('Menu not found');
        }
        return {
          ...menu.toObject(),
          id: menu._id.toString()
        };
      } catch (error) {
        throw new Error(`Error fetching menu: ${error.message}`);
      }
    },

    menuByMenuId: async (parent, { menuId }) => {
      try {
        const menu = await Menu.findOne({ menuId });
        if (!menu) {
          return null;
        }
        return {
          ...menu.toObject(),
          id: menu._id.toString()
        };
      } catch (error) {
        throw new Error(`Error fetching menu: ${error.message}`);
      }
    },

    menuCategories: async () => {
      try {
        const categories = await Menu.distinct('category');
        return categories;
      } catch (error) {
        throw new Error(`Error fetching categories: ${error.message}`);
      }
    },

    cart: async (parent, { cartId }) => {
      try {
        const cart = await Cart.findOne({ cartId });
        if (!cart) {
          return null;
        }
        return {
          ...cart.toObject(),
          id: cart._id.toString()
        };
      } catch (error) {
        throw new Error(`Error fetching cart: ${error.message}`);
      }
    },

    orders: async (parent, { status, paymentStatus, customerId, tableNumber }) => {
      try {
        const query = {};
        if (status) query.orderStatus = status;
        if (paymentStatus) query.paymentStatus = paymentStatus;
        if (customerId) query.customerId = customerId;
        if (tableNumber) query.tableNumber = tableNumber;

        const orders = await Order.find(query).sort({ createdAt: -1 }).limit(100);
        return orders.map(order => ({
          ...order.toObject(),
          id: order._id.toString()
        }));
      } catch (error) {
        throw new Error(`Error fetching orders: ${error.message}`);
      }
    },

    order: async (parent, { id }) => {
      try {
        const order = await Order.findById(id);
        if (!order) {
          throw new Error('Order not found');
        }
        return {
          ...order.toObject(),
          id: order._id.toString()
        };
      } catch (error) {
        throw new Error(`Error fetching order: ${error.message}`);
      }
    },

    orderByOrderId: async (parent, { orderId }) => {
      try {
        const order = await Order.findOne({ orderId });
        if (!order) {
          return null;
        }
        return {
          ...order.toObject(),
          id: order._id.toString()
        };
      } catch (error) {
        throw new Error(`Error fetching order: ${error.message}`);
      }
    },

    checkMenuStock: async (parent, { menuId, quantity }) => {
      try {
        const menu = await Menu.findOne({ menuId });
        if (!menu) {
          throw new Error('Menu not found');
        }

        const results = [];
        for (const ingredient of menu.ingredients) {
          const query = `
            query CheckStock($ingredientId: ID!, $quantity: Float!) {
              checkStock(ingredientId: $ingredientId, quantity: $quantity) {
                available
                currentStock
                requestedQuantity
                message
              }
            }
          `;

          try {
            const data = await callGraphQLService(INVENTORY_SERVICE_URL, query, {
              ingredientId: ingredient.ingredientId,
              quantity: ingredient.quantity * quantity
            });

            results.push({
              available: data.checkStock.available,
              message: data.checkStock.message,
              ingredientId: ingredient.ingredientId,
              ingredientName: ingredient.ingredientName,
              required: ingredient.quantity * quantity,
              available: data.checkStock.currentStock
            });
          } catch (error) {
            results.push({
              available: false,
              message: `Error checking stock for ${ingredient.ingredientName}: ${error.message}`,
              ingredientId: ingredient.ingredientId,
              ingredientName: ingredient.ingredientName,
              required: ingredient.quantity * quantity,
              available: 0
            });
          }
        }

        return results;
      } catch (error) {
        throw new Error(`Error checking menu stock: ${error.message}`);
      }
    }
  },

  Mutation: {
    createMenu: async (parent, { input }) => {
      try {
        const menu = new Menu(input);
        await menu.save();
        return {
          ...menu.toObject(),
          id: menu._id.toString()
        };
      } catch (error) {
        throw new Error(`Error creating menu: ${error.message}`);
      }
    },

    createCart: async (parent, { input }) => {
      try {
        const cart = new Cart(input);
        await cart.save();
        return {
          ...cart.toObject(),
          id: cart._id.toString()
        };
      } catch (error) {
        throw new Error(`Error creating cart: ${error.message}`);
      }
    },

    addItemToCart: async (parent, { cartId, item }) => {
      try {
        const cart = await Cart.findOne({ cartId });
        if (!cart) {
          throw new Error('Cart not found');
        }

        // Check if item already exists
        const existingItemIndex = cart.items.findIndex(i => i.menuId === item.menuId);
        if (existingItemIndex >= 0) {
          cart.items[existingItemIndex].quantity += item.quantity;
        } else {
          cart.items.push(item);
        }

        await cart.save();
        return {
          ...cart.toObject(),
          id: cart._id.toString()
        };
      } catch (error) {
        throw new Error(`Error adding item to cart: ${error.message}`);
      }
    },

    createOrder: async (parent, { input }) => {
      try {
        const { orderId, customerId, tableNumber, items, paymentMethod, loyaltyPointsUsed, notes } = input;

        // Calculate totals
        const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * 0.1;
        const serviceCharge = subtotal * 0.05;
        const discount = loyaltyPointsUsed ? (loyaltyPointsUsed * 100) : 0; // 1 point = 100 rupiah
        const total = subtotal + tax + serviceCharge - discount;

        // Create order
        const order = new Order({
          orderId,
          customerId,
          tableNumber,
          items,
          subtotal,
          tax,
          serviceCharge,
          discount,
          loyaltyPointsUsed: loyaltyPointsUsed || 0,
          total,
          paymentMethod: paymentMethod || 'cash',
          notes
        });

        await order.save();

        // Integrate with Kitchen Service
        let kitchenOrderCreated = false;
        try {
          const kitchenQuery = `
            mutation CreateKitchenOrder($input: CreateKitchenOrderInput!) {
              createKitchenOrder(input: $input) {
                id
                orderId
                status
              }
            }
          `;

          await callGraphQLService(KITCHEN_SERVICE_URL, kitchenQuery, {
            input: {
              orderId: orderId,
              tableNumber: tableNumber,
              items: items.map(item => ({
                menuId: item.menuId,
                name: item.name,
                quantity: item.quantity,
                specialInstructions: item.specialInstructions
              })),
              priority: 0
            }
          });
          kitchenOrderCreated = true;

          // Update order kitchen status
          order.kitchenStatus = 'pending';
          await order.save();
        } catch (error) {
          console.error('Error creating kitchen order:', error.message);
        }

        // Integrate with Inventory Service - reduce stock
        let stockUpdated = false;
        try {
          // Get menu items to check ingredients
          for (const orderItem of items) {
            const menu = await Menu.findOne({ menuId: orderItem.menuId });
            if (menu && menu.ingredients) {
              for (const ingredient of menu.ingredients) {
                const reduceStockQuery = `
                  mutation ReduceStock($ingredientId: ID!, $quantity: Float!, $reason: String, $referenceId: String, $referenceType: String) {
                    reduceStock(ingredientId: $ingredientId, quantity: $quantity, reason: $reason, referenceId: $referenceId, referenceType: $referenceType) {
                      id
                      quantity
                    }
                  }
                `;

                await callGraphQLService(INVENTORY_SERVICE_URL, reduceStockQuery, {
                  ingredientId: ingredient.ingredientId,
                  quantity: ingredient.quantity * orderItem.quantity,
                  reason: `Order ${orderId}`,
                  referenceId: orderId,
                  referenceType: 'order'
                });
              }
            }
          }
          stockUpdated = true;
        } catch (error) {
          console.error('Error updating inventory:', error.message);
        }

        // Integrate with User Service - earn loyalty points
        let loyaltyPointsEarned = 0;
        if (customerId) {
          try {
            // Calculate points (1% of total)
            loyaltyPointsEarned = Math.floor(total * 0.01);

            const earnPointsQuery = `
              mutation EarnPoints($customerId: ID!, $points: Float!, $orderId: String, $description: String) {
                earnPoints(customerId: $customerId, points: $points, orderId: $orderId, description: $description) {
                  id
                  points
                }
              }
            `;

            await callGraphQLService(USER_SERVICE_URL, earnPointsQuery, {
              customerId: customerId,
              points: loyaltyPointsEarned,
              orderId: orderId,
              description: `Points earned from order ${orderId}`
            });

            order.loyaltyPointsEarned = loyaltyPointsEarned;
            await order.save();
          } catch (error) {
            console.error('Error earning loyalty points:', error.message);
          }
        }

        return {
          order: {
            ...order.toObject(),
            id: order._id.toString()
          },
          kitchenOrderCreated,
          stockUpdated,
          loyaltyPointsEarned,
          message: 'Order created successfully'
        };
      } catch (error) {
        throw new Error(`Error creating order: ${error.message}`);
      }
    },

    createOrderFromCart: async (parent, { cartId, input }) => {
      try {
        const cart = await Cart.findOne({ cartId });
        if (!cart) {
          throw new Error('Cart not found');
        }

        // Create order from cart
        const orderInput = {
          ...input,
          items: cart.items.map(item => ({
            menuId: item.menuId,
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            specialInstructions: item.specialInstructions
          }))
        };

        const result = await resolvers.Mutation.createOrder(parent, { input: orderInput });

        // Update cart status
        cart.status = 'completed';
        await cart.save();

        return result;
      } catch (error) {
        throw new Error(`Error creating order from cart: ${error.message}`);
      }
    },

    updateOrderStatus: async (parent, { orderId, status }) => {
      try {
        const order = await Order.findOne({ orderId });
        if (!order) {
          throw new Error('Order not found');
        }

        order.orderStatus = status;
        await order.save();

        // If order is completed, update kitchen service
        if (status === 'completed') {
          try {
            const kitchenOrder = await callGraphQLService(KITCHEN_SERVICE_URL, `
              query GetKitchenOrder($orderId: String!) {
                kitchenOrderByOrderId(orderId: $orderId) {
                  id
                }
              }
            `, { orderId });

            if (kitchenOrder && kitchenOrder.kitchenOrderByOrderId) {
              await callGraphQLService(KITCHEN_SERVICE_URL, `
                mutation CompleteOrder($orderId: ID!) {
                  completeOrder(orderId: $orderId) {
                    id
                    status
                  }
                }
              `, { orderId: kitchenOrder.kitchenOrderByOrderId.id });
            }
          } catch (error) {
            console.error('Error updating kitchen order:', error.message);
          }
        }

        return {
          ...order.toObject(),
          id: order._id.toString()
        };
      } catch (error) {
        throw new Error(`Error updating order status: ${error.message}`);
      }
    },

    sendToKitchen: async (parent, { orderId }) => {
      try {
        const order = await Order.findOne({ orderId });
        if (!order) {
          throw new Error('Order not found');
        }

        // Create kitchen order if not exists
        try {
          const kitchenQuery = `
            mutation CreateKitchenOrder($input: CreateKitchenOrderInput!) {
              createKitchenOrder(input: $input) {
                id
                orderId
                status
              }
            }
          `;

          await callGraphQLService(KITCHEN_SERVICE_URL, kitchenQuery, {
            input: {
              orderId: order.orderId,
              tableNumber: order.tableNumber,
              items: order.items.map(item => ({
                menuId: item.menuId,
                name: item.name,
                quantity: item.quantity,
                specialInstructions: item.specialInstructions
              })),
              priority: 0
            }
          });

          order.kitchenStatus = 'pending';
          order.orderStatus = 'preparing';
          await order.save();
        } catch (error) {
          throw new Error(`Error sending to kitchen: ${error.message}`);
        }

        return {
          ...order.toObject(),
          id: order._id.toString()
        };
      } catch (error) {
        throw new Error(`Error sending to kitchen: ${error.message}`);
      }
    }
  }
};

module.exports = resolvers;

