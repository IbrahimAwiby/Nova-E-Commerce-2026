import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User";
import Product from "./models/Product";
import Category from "./models/Category";
import { config } from "./config/config";

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log("Connected to MongoDB");

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Category.deleteMany({});

    // Create admin user
    const adminUser = await User.create({
      firstName: "Admin",
      lastName: "User",
      email: "admin@example.com",
      password: "Admin123!",
      role: "admin",
      isVerified: true,
    });
    console.log("Admin user created");

    // Create categories
    const categories = await Category.insertMany([
      { name: "Electronics", description: "Electronic devices" },
      { name: "Clothing", description: "Fashion items" },
      { name: "Books", description: "Books and publications" },
      { name: "Home & Garden", description: "Home improvement" },
    ]);
    console.log("Categories created");

    // Create sample products
    const products = await Product.insertMany([
      {
        name: "Wireless Headphones",
        description: "Premium wireless headphones with noise cancellation",
        price: 99.99,
        discountPrice: 79.99,
        stockQuantity: 50,
        category: categories[0]._id,
        brand: "AudioTech",
        images: [
          { public_id: "sample1", url: "https://via.placeholder.com/150" },
        ],
        isFeatured: true,
        createdBy: adminUser._id,
      },
      {
        name: "Smartphone Case",
        description: "Durable smartphone case",
        price: 19.99,
        stockQuantity: 200,
        category: categories[0]._id,
        brand: "PhoneGuard",
        images: [
          { public_id: "sample2", url: "https://via.placeholder.com/150" },
        ],
        createdBy: adminUser._id,
      },
      {
        name: "Cotton T-Shirt",
        description: "Comfortable cotton t-shirt",
        price: 24.99,
        stockQuantity: 150,
        category: categories[1]._id,
        brand: "FashionBrand",
        images: [
          { public_id: "sample3", url: "https://via.placeholder.com/150" },
        ],
        createdBy: adminUser._id,
      },
    ]);
    console.log("Products created");
    console.log("Seed completed!");

    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
};

seedData();
