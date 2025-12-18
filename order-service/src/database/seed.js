const db = require('./connection');
const Menu = require('./models/Menu');
require('dotenv').config();

async function seed() {
  try {
    console.log('🔄 Seeding Order Service database...');

    // Clear existing data
    await Menu.deleteMany({});

    // Insert sample menu items
    const menuItems = [
      {
        menuId: 'MENU001',
        name: 'Nasi Goreng Spesial',
        description: 'Nasi goreng dengan telur, ayam, dan kerupuk',
        category: 'Main Course',
        price: 25000,
        ingredients: [
          { ingredientId: '1', ingredientName: 'Beras', quantity: 0.2, unit: 'kg' },
          { ingredientId: '2', ingredientName: 'Ayam', quantity: 0.1, unit: 'kg' },
          { ingredientId: '7', ingredientName: 'Telur', quantity: 1, unit: 'butir' }
        ],
        preparationTime: 15,
        tags: ['popular', 'spicy'],
        available: true
      },
      {
        menuId: 'MENU002',
        name: 'Ayam Goreng Kremes',
        description: 'Ayam goreng krispi dengan kremes renyah',
        category: 'Main Course',
        price: 35000,
        ingredients: [
          { ingredientId: '2', ingredientName: 'Ayam', quantity: 0.3, unit: 'kg' },
          { ingredientId: '6', ingredientName: 'Minyak Goreng', quantity: 0.1, unit: 'liter' }
        ],
        preparationTime: 20,
        tags: ['popular', 'fried'],
        available: true
      },
      {
        menuId: 'MENU003',
        name: 'Ikan Bakar',
        description: 'Ikan segar dibakar dengan bumbu khas',
        category: 'Main Course',
        price: 40000,
        ingredients: [
          { ingredientId: '3', ingredientName: 'Ikan', quantity: 0.3, unit: 'kg' },
          { ingredientId: '5', ingredientName: 'Bumbu Dasar', quantity: 1, unit: 'pack' }
        ],
        preparationTime: 25,
        tags: ['grilled', 'fresh'],
        available: true
      },
      {
        menuId: 'MENU004',
        name: 'Gado-Gado',
        description: 'Sayuran segar dengan bumbu kacang',
        category: 'Appetizer',
        price: 20000,
        ingredients: [
          { ingredientId: '4', ingredientName: 'Sayuran Mix', quantity: 0.2, unit: 'kg' },
          { ingredientId: '8', ingredientName: 'Tahu', quantity: 2, unit: 'potong' }
        ],
        preparationTime: 10,
        tags: ['vegetarian', 'healthy'],
        available: true
      },
      {
        menuId: 'MENU005',
        name: 'Es Jeruk',
        description: 'Minuman jeruk segar',
        category: 'Beverage',
        price: 8000,
        ingredients: [],
        preparationTime: 5,
        tags: ['cold', 'refreshing'],
        available: true
      },
      {
        menuId: 'MENU006',
        name: 'Es Teh Manis',
        description: 'Teh manis dingin',
        category: 'Beverage',
        price: 5000,
        ingredients: [],
        preparationTime: 3,
        tags: ['cold', 'sweet'],
        available: true
      }
    ];

    await Menu.insertMany(menuItems);

    console.log('✅ Order Service seeding completed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seed();

