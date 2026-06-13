import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User, Category, Product, Banner } from "./models.js";

const DEFAULT_MONGODB_URI = "mongodb+srv://miyula:12miyula.@cluster0.imevbm5.mongodb.net/gamingr4d?retryWrites=true&w=majority&appName=Cluster0";

export async function connectDB() {
  const uri = process.env.MONGODB_URI || DEFAULT_MONGODB_URI;

  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(uri);
    console.log("MongoDB connected successfully!");

    // Seed the database if necessary
    await seedDatabase();
  } catch (err) {
    console.error("MongoDB connection error:", err);
    // Do not crash the server immediately, but log it so the user can diagnose
  }
}

async function seedDatabase() {
  try {
    // 1. Seed Default Admin
    const adminCount = await User.countDocuments({ role: "admin" });
    if (adminCount === 0) {
      console.log("No admin found. Seeding default admin user...");
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await User.create({
        username: "admin",
        email: "admin@gamingr4d.com",
        password: hashedPassword,
        role: "admin",
      });
      console.log("Seed admin successfully: username: admin / password: admin123");
    }

    // 2. Seed Categories
    const categoryCount = await Category.countDocuments();
    let mlCategory, ffCategory, pubgCategory, genshinCategory;

    if (categoryCount === 0) {
      console.log("Seeding default categories...");
      mlCategory = await Category.create({
        name: "Mobile Legends",
        description: "Recharge MLBB Diamonds instantly with player ID and Zone ID.",
        image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop",
        slug: "mobile-legends",
      });

      ffCategory = await Category.create({
        name: "Free Fire",
        description: "Get Free Fire Diamonds instantly. Enter your Player ID.",
        image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=600&auto=format&fit=crop",
        slug: "free-fire",
      });

      pubgCategory = await Category.create({
        name: "PUBG Mobile",
        description: "Buy UC for PUBG Mobile instantly with your Character ID.",
        image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=600&auto=format&fit=crop",
        slug: "pubg-mobile",
      });

      genshinCategory = await Category.create({
        name: "Genshin Impact",
        description: "Recharge Crystals and Welkin Moon with your UID and Server.",
        image: "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=600&auto=format&fit=crop",
        slug: "genshin-impact",
      });

      console.log("Categories seeded successfully.");
    } else {
      mlCategory = await Category.findOne({ slug: "mobile-legends" });
      ffCategory = await Category.findOne({ slug: "free-fire" });
      pubgCategory = await Category.findOne({ slug: "pubg-mobile" });
      genshinCategory = await Category.findOne({ slug: "genshin-impact" });
    }

    // 3. Seed Products
    const productCount = await Product.countDocuments();
    if (productCount === 0 && mlCategory && ffCategory && pubgCategory && genshinCategory) {
      console.log("Seeding default products...");

      // Mobile Legends Diamonds
      await Product.create({
        title: "Mobile Legends: Bang Bang Diamonds",
        description: "Official MLBB top-up. Diamonds are credited directly to your in-game wallet. Fast transaction and reliable service.",
        image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop",
        category: mlCategory._id,
        status: "active",
        gameName: "Mobile Legends",
        requiresZoneId: true,
        instructions: "Please enter your User ID & Zone ID. You can find them by clicking on your avatar inside the game. E.g. User ID: 12345678, Zone ID: 1234.",
        pricingOptions: [
          { optionId: "ml_86", name: "86 Diamonds", price: 1.50, originalPrice: 2.00, diamondCount: 86 },
          { optionId: "ml_172", name: "172 Diamonds", price: 2.90, originalPrice: 3.50, diamondCount: 172 },
          { optionId: "ml_257", name: "257 Diamonds", price: 4.30, originalPrice: 5.00, diamondCount: 257 },
          { optionId: "ml_706", name: "706 Diamonds", price: 11.50, originalPrice: 14.00, diamondCount: 706 },
          { optionId: "ml_pass", name: "Weekly Diamond Pass", price: 1.99, originalPrice: 2.99, diamondCount: 220 },
        ],
      });

      // Free Fire Diamonds
      await Product.create({
        title: "Free Fire Diamonds",
        description: "Equip yourself with Free Fire diamonds to buy skins, characters, and other premium enhancements instantly.",
        image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=600&auto=format&fit=crop",
        category: ffCategory._id,
        status: "active",
        gameName: "Free Fire",
        requiresZoneId: false,
        instructions: "Please enter your Player ID from your games profile. Example: Player ID: 987654321.",
        pricingOptions: [
          { optionId: "ff_110", name: "100 + 10 Diamonds", price: 0.99, originalPrice: 1.20, diamondCount: 110 },
          { optionId: "ff_341", name: "310 + 31 Diamonds", price: 2.99, originalPrice: 3.60, diamondCount: 341 },
          { optionId: "ff_572", name: "520 + 52 Diamonds", price: 4.90, originalPrice: 5.90, diamondCount: 572 },
          { optionId: "ff_pass", name: "Weekly Membership Pass", price: 1.80, originalPrice: 2.50, diamondCount: 450 },
        ],
      });

      // PUBG Mobile UC
      await Product.create({
        title: "PUBG Mobile Unknown Cash (UC)",
        description: "Official PUBG Mobile PlayerUnknown's Battlegrounds UC recharge. Get skins, outfits, and the elite Royale Pass directly.",
        image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=600&auto=format&fit=crop",
        category: pubgCategory._id,
        status: "active",
        gameName: "PUBG Mobile",
        requiresZoneId: false,
        instructions: "Please enter your PUBG Character ID. Find it via your profile tab in the main game lobby.",
        pricingOptions: [
          { optionId: "pubg_60", name: "60 UC", price: 0.99, originalPrice: 1.10, diamondCount: 60 },
          { optionId: "pubg_325", name: "325 UC", price: 4.80, originalPrice: 5.50, diamondCount: 325 },
          { optionId: "pubg_660", name: "660 UC", price: 9.50, originalPrice: 10.90, diamondCount: 660 },
        ],
      });

      // Genshin Impact Genesis Crystals
      await Product.create({
        title: "Genshin Impact Genesis Crystals & Welkin",
        description: "Official Genshin Impact crystals recharge. Can be converted to Primogems for wishing and getting newest characters.",
        image: "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=600&auto=format&fit=crop",
        category: genshinCategory._id,
        status: "active",
        gameName: "Genshin Impact",
        requiresZoneId: true, // we will use zone ID input field as Server Selection
        instructions: "Enter your UID and select your Server. (E.g. UID: 801234567, Server/Zone: Asia, America, Europe, TW/HK/MO).",
        pricingOptions: [
          { optionId: "genshin_60", name: "60 Genesis Crystals", price: 0.99, originalPrice: 1.10, diamondCount: 60 },
          { optionId: "genshin_330", name: "300 + 30 Genesis Crystals", price: 4.90, originalPrice: 5.20, diamondCount: 330 },
          { optionId: "genshin_1090", name: "980 + 110 Genesis Crystals", price: 14.90, originalPrice: 16.50, diamondCount: 1090 },
          { optionId: "genshin_welkin", name: "Blessing of the Welkin Moon", price: 4.99, originalPrice: 6.00, diamondCount: 300 },
        ],
      });

      console.log("Products seeded successfully.");
    }

    // 4. Seed Banners
    const bannerCount = await Banner.countDocuments();
    if (bannerCount === 0) {
      console.log("Seeding default banners...");
      await Banner.create([
        {
          title: "Premium Game Diamonds & Top-Ups",
          subtitle: "Quick transaction, safe top-ups, and 24/7 dedicated game credits delivery system.",
          image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1200&auto=format&fit=crop",
          link: "/category/mobile-legends",
          status: "active",
        },
        {
          title: "Weekly Diamond Pass Active!",
          subtitle: "Get MLBB Weekly Diamond Pass worth 220 Diamonds today at only $1.99!",
          image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=1200&auto=format&fit=crop",
          link: "/category/mobile-legends",
          status: "active",
        },
        {
          title: "PUBG Mobile UC Sale Event",
          subtitle: "Recharge PUBG UC now and unlock the premium royale pass with extra seasonal perks.",
          image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=1200&auto=format&fit=crop",
          link: "/category/pubg-mobile",
          status: "active",
        },
      ]);
      console.log("Banners seeded successfully.");
    }
  } catch (error) {
    console.error("Error seeding database records:", error);
  }
}
