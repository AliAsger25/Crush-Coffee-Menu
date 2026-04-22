const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('./models/Category');
const Dish = require('./models/Dish');

dotenv.config();

const menuData = [
  {
    category: "HOT COFFEE",
    dishes: [
      { name: "Esspresso", price: 80 },
      { name: "Cortado", price: 130 },
      { name: "Americano", price: 120 },
      { name: "Cappuccino", price: 130 },
      { name: "Latte", price: 140 },
      { name: "Flat White", price: 150 },
      { name: "Mocha", price: 150 }
    ]
  },
  {
    category: "COLD COFFEE",
    dishes: [
      { name: "OG Cold Coffee (Regular) Medium/Dark", price: 150 },
      { name: "OG Cold Coffee (Large) Medium/Dark", price: 190 },
      { name: "Vanilla Cold Coffee", price: 210 },
      { name: "Irish Cold Coffee", price: 210 },
      { name: "Hazelnut Cold Coffee", price: 210 },
      { name: "Salted Caramel Cold Coffee", price: 210 },
      { name: "Nutella Cold Coffee", price: 230 },
      { name: "Biscoff Cold Coffee", price: 230 },
      { name: "Oreo Cold Coffee", price: 210 },
      { name: "Brownie Cold Coffee", price: 230 },
      { name: "Honey Almond Cold Coffee (Regular)", price: 200 },
      { name: "Honey Almond Cold Coffee (Large)", price: 260 },
      { name: "Java Chip Cold Coffee", price: 210 }
    ]
  },
  {
    category: "MOCHA COLD COFFEE",
    dishes: [
      { name: "OG Mocha", price: 210 },
      { name: "Crush Special Mocha", price: 230 },
      { name: "Salted Caramel Mocha", price: 220 },
      { name: "Cookie Crumble Mocha", price: 240 },
      { name: "Almond Crunch Mocha", price: 240 }
    ]
  },
  {
    category: "ICED COFFEE",
    dishes: [
      { name: "Iced Americano", price: 110 },
      { name: "Iced Mocha", price: 150 },
      { name: "Vietnamese Iced Coffee", price: 170 },
      { name: "Iced Latte", price: 150 }
    ]
  },
  {
    category: "BEVERAGES",
    dishes: [
      { name: "Water Bottle", price: 20 }
    ]
  },
  {
    category: "ENERGY ZONE",
    dishes: [
      { name: "Red Bull Energy Drink", price: 150 },
      { name: "Red Bull Sugarfree", price: 150 },
      { name: "Red Bull Yellow Edition", price: 150 },
      { name: "Red Bull Red Edition", price: 150 }
    ]
  },
  {
    category: "MILK SHAKES",
    dishes: [
      { name: "Oreo Shake", price: 190 },
      { name: "Salted Caramel Shake", price: 190 },
      { name: "Belgian Chocolate Shake", price: 210 },
      { name: "Nutella Shake", price: 210 },
      { name: "Coconut Shake", price: 210 },
      { name: "Strawberry Oreo Shake", price: 190 },
      { name: "Biscoff Shake", price: 210 },
      { name: "Brownie Shake", price: 190 },
      { name: "American Mud Pie Shake", price: 210 }
    ]
  },
  {
    category: "SMOOTHIES",
    dishes: [
      { name: "Mango Madness Smoothie", price: 170 },
      { name: "Berry Berry Smoothie", price: 190 },
      { name: "Mix Fruit Smoothie", price: 190 },
      { name: "Strawberry Smoothie", price: 170 }
    ]
  },
  {
    category: "ICE CRUSHERS",
    dishes: [
      { name: "Green Apple", price: 100 },
      { name: "Strawberry", price: 110 },
      { name: "Black Currant", price: 110 },
      { name: "Mosambi", price: 120 },
      { name: "Cucumber Cooler", price: 120 }
    ]
  },
  {
    category: "TEA",
    dishes: [
      { name: "Ekdum Kadak Chai", price: 90 },
      { name: "Jaggery Masala Tea", price: 90 },
      { name: "Bun Maska", price: 90 }
    ]
  },
  {
    category: "ICED TEA",
    dishes: [
      { name: "Blue Berry Rose Mint Iced Tea", price: 160 },
      { name: "Irish Iced Tea", price: 140 },
      { name: "Apple Mint Iced Tea", price: 140 },
      { name: "Peach Iced Tea", price: 140 },
      { name: "Lemon Iced Tea", price: 140 }
    ]
  },
  {
    category: "LEMON DRINK",
    dishes: [
      { name: "Classic Nimbu Pani", price: 160 },
      { name: "Kacha Aam Tangy Twist", price: 180 },
      { name: "Masala Lemonade", price: 150 }
    ]
  },
  {
    category: "TEA (WITHOUT MILK)",
    dishes: [
      { name: "Masala Lemon Tea", price: 90 },
      { name: "Hot Lemon Tea", price: 90 },
      { name: "Hot Masala Lemonade", price: 90 },
      { name: "Green Tea", price: 90 }
    ]
  },
  {
    category: "MOJITO",
    dishes: [
      { name: "Virgin Mint Mojito", price: 140 },
      { name: "Mixed Berry Mojito", price: 150 }
    ]
  },
  {
    category: "HOT CHOCOLATE",
    dishes: [
      { name: "Classic Hot Chocolate", price: 180 },
      { name: "Nutella Hot Chocolate", price: 200 },
      { name: "Caramel Hot Chocolate", price: 200 }
    ]
  },
  {
    category: "COFFEE AFFOGATO",
    dishes: [
      { name: "Plain Affogato", price: 150 },
      { name: "Biscoff Affogato", price: 180 },
      { name: "Nutella Affogato", price: 170 },
      { name: "Brownie Affogato", price: 180 }
    ]
  },
  {
    category: "PAV BHAJI",
    dishes: [
      { name: "Butter Pav Bhaji", price: 140 },
      { name: "Paneer Pav Bhaji", price: 150 },
      { name: "Cheese Pav Bhaji", price: 160 }
    ]
  },
  {
    category: "INDIAN PLATTER COMBOS",
    dishes: [
      { name: "Sev Tamatar/Paratha/Jeera Rice/Salad", price: 190 },
      { name: "Punjabi Paneer/Paratha/Jeera Rice/Salad", price: 190 },
      { name: "Chole Masala/Paratha/Jeera Rice/Salad", price: 190 },
      { name: "Dal Makhani/Paratha/Jeera Rice/Salad", price: 190 }
    ]
  },
  {
    category: "BURGER",
    dishes: [
      { name: "Veg Burger", price: 90 },
      { name: "Cheese Burst", price: 120 },
      { name: "Mint Mayo", price: 100 },
      { name: "Paneer Tikka", price: 120 }
    ]
  },
  {
    category: "PASTA",
    dishes: [
      { name: "White Cheese Pasta", price: 250 },
      { name: "Red Sauce Pasta", price: 220 },
      { name: "Mix Sauce Pasta", price: 240 },
      { name: "Peri Peri Pasta", price: 230 }
    ]
  },
  {
    category: "ITALIAN RICE WITH GRAVY",
    dishes: [
      { name: "Exotic Paprika Rice", price: 220 },
      { name: "White Sauce Paprika Rice", price: 220 }
    ]
  },
  {
    category: "SANDWICH",
    dishes: [
      { name: "Cheese Chutney Sandwich", price: 160 },
      { name: "Paneer Tikka Masala Sandwich", price: 180 },
      { name: "Exotic Corn Mayo Sandwich", price: 160 },
      { name: "Veg Club Pizza Style Sandwich", price: 150 },
      { name: "Bombay Kaccha Sandwich", price: 140 }
    ]
  },
  {
    category: "KHICHDI",
    dishes: [
      { name: "Butter Khichdi", price: 160 },
      { name: "Punjabi Khichdi", price: 180 },
      { name: "Paneer Khichdi", price: 190 },
      { name: "Chola Masala / Jeera Rice", price: 190 },
      { name: "Dal Makhani / Jeera Rice", price: 190 }
    ]
  },
  {
    category: "FRIES",
    dishes: [
      { name: "Peri Peri", price: 170 },
      { name: "Salted", price: 160 },
      { name: "Cheese Burst", price: 180 }
    ]
  },
  {
    category: "FRIED MOMOS",
    dishes: [
      { name: "Veg Momos", price: 160 },
      { name: "Paneer Momos", price: 160 },
      { name: "Cheese Corn Momos", price: 160 }
    ]
  },
  {
    category: "CHINESE",
    dishes: [
      { name: "Chilli Paneer (Semi Gravy)", price: 200 },
      { name: "Manchurian (Semi Gravy)", price: 180 },
      { name: "Schezwan Noodles", price: 180 },
      { name: "Schezwan Fried Rice", price: 150 },
      { name: "Crispy Corn", price: 160 },
      { name: "Hakka Noodles", price: 160 }
    ]
  },
  {
    category: "DESSERT",
    dishes: [
      { name: "Brownie Sundae", price: 180 },
      { name: "Brownie Chocolate", price: 160 },
      { name: "Kunafa", price: 360 }
    ]
  },
  {
    category: "QUICK BITES",
    dishes: [
      { name: "Nachos And Dip", price: 160 }
    ]
  },
  {
    category: "THIN CRUST PIZZAS",
    dishes: [
      { name: "Veg Garden Fresh", price: 210 },
      { name: "American Corn", price: 200 },
      { name: "Grand Exotic", price: 230 },
      { name: "Double Cheese", price: 190 },
      { name: "Paneer Tikka", price: 240 }
    ]
  },
  {
    category: "GARLIC BREAD (4 PCS)",
    dishes: [
      { name: "Cheese Burst", price: 160 },
      { name: "Garlic Bread Supreme", price: 150 },
      { name: "Plain Garlic Bread", price: 140 }
    ]
  },
  {
    category: "MAGGI",
    dishes: [
      { name: "Desi Maggi (Double Masala)", price: 140 },
      { name: "Chinese Style Maggi", price: 150 },
      { name: "Peri Peri Maggi", price: 160 },
      { name: "Punjabi Tadka Maggi", price: 170 }
    ]
  },
  {
    category: "JAIN SPECIAL",
    dishes: [
      { name: "Veg Sandwich", price: 170 },
      { name: "Exotic Corn Mayo Sandwich", price: 180 },
      { name: "White Cheese Pasta", price: 270 },
      { name: "Butter Khichdi", price: 180 },
      { name: "Crispy Corn", price: 180 },
      { name: "Fried Rice", price: 170 },
      { name: "Corn Pizza", price: 220 },
      { name: "Paneer Exotic Pizza", price: 260 },
      { name: "Hakka Noodles", price: 180 }
    ]
  }
];

const seedMenu = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected!');

    // Clear existing data
    await Category.deleteMany();
    await Dish.deleteMany();
    console.log('Cleared existing data.');

    for (let i = 0; i < menuData.length; i++) {
      const catData = menuData[i];
      
      // Create Category
      const newCat = await Category.create({ 
        name: catData.category,
        orderIndex: i
      });

      // Create Dishes for this category
      const dishesToInsert = catData.dishes.map(dish => ({
        name: dish.name,
        price: dish.price,
        category: newCat._id
      }));

      await Dish.insertMany(dishesToInsert);
      console.log(`Inserted category: ${catData.category} with ${dishesToInsert.length} dishes.`);
    }

    console.log('Menu Successfully Seeded!');
    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedMenu();
