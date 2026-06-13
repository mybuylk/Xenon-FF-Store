import express, { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { User, Product, Category, Banner, Order, Payment } from "./models.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "gaming_r4d_diamond_store_secret_key_2026_xyz";

// Custom type declaration for Express requests
export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: "user" | "admin";
    username: string;
  };
}

// --- AUTH MIDDLEWARE ---
export const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    res.status(401).json({ error: "Access token missing" });
    return;
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      res.status(403).json({ error: "Invalid or expired token" });
      return;
    }
    req.user = user as AuthenticatedRequest["user"];
    next();
  });
};

export const requireAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  if (!req.user || req.user.role !== "admin") {
    res.status(403).json({ error: "Access denied. Admins only." });
    return;
  }
  next();
};

// --- AUTH ROUTES ---
router.post("/auth/register", async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      res.status(400).json({ error: "All fields are required" });
      return;
    }

    const emailExists = await User.findOne({ email: email.toLowerCase() });
    if (emailExists) {
      res.status(400).json({ error: "Email already registered" });
      return;
    }

    const usernameExists = await User.findOne({ username: username.trim() });
    if (usernameExists) {
      res.status(400).json({ error: "Username already taken" });
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      username: username.trim(),
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "user", // default role
    });

    // Create token
    const token = jwt.sign(
      { userId: newUser._id, email: newUser.email, role: newUser.role, username: newUser.username },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Registration successful",
      token,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Registration failed" });
  }
});

router.post("/auth/login", async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role, username: user.username },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Login failed" });
  }
});

router.get("/auth/me", authenticateToken as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user?.userId).select("-password");
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- ADMIN USERS ENDPOINTS ---
router.get("/admin/users", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/admin/users/:id/role", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { role } = req.body;
    if (role !== "user" && role !== "admin") {
      res.status(400).json({ error: "Invalid role value" });
      return;
    }

    const updatedUser = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select("-password");
    if (!updatedUser) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.json({ message: "User role updated successfully", user: updatedUser });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/admin/users/:id", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json({ message: "User account deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});


// --- CATEGORIES ROUTES ---
router.get("/categories", async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/categories", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, description, image, slug } = req.body;
    if (!name || !image || !slug) {
      res.status(400).json({ error: "Name, image, and slug are required" });
      return;
    }

    const formattedSlug = slug.toLowerCase().replace(/\s+/g, "-");
    const exists = await Category.findOne({ slug: formattedSlug });
    if (exists) {
      res.status(400).json({ error: "Category with this slug already exists" });
      return;
    }

    const newCategory = await Category.create({ name, description, image, slug: formattedSlug });
    res.status(201).json(newCategory);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/categories/:id", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, description, image, slug } = req.body;
    const updateData: any = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (image) updateData.image = image;
    if (slug) updateData.slug = slug.toLowerCase().replace(/\s+/g, "-");

    const updatedCategory = await Category.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!updatedCategory) {
      res.status(404).json({ error: "Category not found" });
      return;
    }
    res.json(updatedCategory);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/categories/:id", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const cid = req.params.id;
    // Check if any product is assigned to this category
    const productExists = await Product.findOne({ category: cid });
    if (productExists) {
      res.status(400).json({ error: "Cannot delete category with associated products. Reassign the products first." });
      return;
    }

    const deleted = await Category.findByIdAndDelete(cid);
    if (!deleted) {
      res.status(404).json({ error: "Category not found" });
      return;
    }
    res.json({ message: "Category deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});


// --- PRODUCTS ROUTES ---
router.get("/products", async (req: Request, res: Response): Promise<void> => {
  try {
    const { categoryId } = req.query;
    const filter: any = { status: "active" };

    if (categoryId) {
      filter.category = categoryId;
    }

    const products = await Product.find(filter).populate("category").sort({ createdAt: -1 });
    res.json(products);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/products/all", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const products = await Product.find().populate("category").sort({ createdAt: -1 });
    res.json(products);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/products/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id).populate("category");
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json(product);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/products", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { title, description, image, category, status, pricingOptions, gameName, requiresZoneId, instructions } = req.body;

    if (!title || !description || !image || !category || !pricingOptions || !gameName) {
      res.status(400).json({ error: "Required fields missing: title, description, image, category, pricingOptions, gameName" });
      return;
    }

    const newProduct = await Product.create({
      title,
      description,
      image,
      category,
      status: status || "active",
      pricingOptions,
      gameName,
      requiresZoneId: requiresZoneId ?? false,
      instructions,
    });

    const populated = await Product.findById(newProduct._id).populate("category");
    res.status(201).json(populated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/products/:id", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { title, description, image, category, status, pricingOptions, gameName, requiresZoneId, instructions } = req.body;

    const updateData: any = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (image) updateData.image = image;
    if (category) updateData.category = category;
    if (status) updateData.status = status;
    if (pricingOptions) updateData.pricingOptions = pricingOptions;
    if (gameName) updateData.gameName = gameName;
    if (requiresZoneId !== undefined) updateData.requiresZoneId = requiresZoneId;
    if (instructions !== undefined) updateData.instructions = instructions;

    const updated = await Product.findByIdAndUpdate(req.params.id, updateData, { new: true }).populate("category");
    if (!updated) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/products/:id", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json({ message: "Product deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});


// --- BANNERS ROUTES ---
router.get("/banners", async (req: Request, res: Response): Promise<void> => {
  try {
    const banners = await Banner.find({ status: "active" }).sort({ createdAt: -1 });
    res.json(banners);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/banners/all", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const banners = await Banner.find().sort({ createdAt: -1 });
    res.json(banners);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/banners", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { title, subtitle, image, link, status } = req.body;
    if (!title || !image) {
      res.status(400).json({ error: "Title and image are required" });
      return;
    }

    const newBanner = await Banner.create({ title, subtitle, image, link, status: status || "active" });
    res.status(201).json(newBanner);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/banners/:id", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { title, subtitle, image, link, status } = req.body;
    const updateData: any = {};
    if (title) updateData.title = title;
    if (subtitle !== undefined) updateData.subtitle = subtitle;
    if (image) updateData.image = image;
    if (link !== undefined) updateData.link = link;
    if (status) updateData.status = status;

    const updated = await Banner.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!updated) {
      res.status(404).json({ error: "Banner not found" });
      return;
    }
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/banners/:id", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const deleted = await Banner.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: "Banner not found" });
      return;
    }
    res.json({ message: "Banner deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});


// --- ORDERS & TRANSACTION MANAGEMENT ROUTES ---
router.post("/orders", async (req: Request, res: Response): Promise<void> => {
  try {
    const { userEmail, gameName, playerId, zoneId, server, items, paymentMethod, userId } = req.body;

    if (!userEmail || !gameName || !playerId || !items || items.length === 0 || !paymentMethod) {
      res.status(400).json({ error: "Required order variables missing: email, game, playerId, items, paymentMethod" });
      return;
    }

    // Double check item formats and calculate total sum
    let total = 0;
    const formattedItems = items.map((item: any) => {
      total += Number(item.price) * Number(item.quantity || 1);
      return {
        productId: item.productId,
        productTitle: item.productTitle,
        optionName: item.optionName,
        price: Number(item.price),
        quantity: Number(item.quantity || 1),
        diamondCount: Number(item.diamondCount),
      };
    });

    const randId = Math.floor(100000 + Math.random() * 900000);
    const orderNumber = `G4D-${Date.now().toString().slice(-6)}-${randId}`;

    const newOrder = await Order.create({
      orderNumber,
      userId: userId || null,
      userEmail: userEmail.toLowerCase(),
      gameName,
      playerId,
      zoneId: zoneId || "",
      server: server || "",
      items: formattedItems,
      totalPrice: total,
      paymentMethod,
      paymentStatus: "unpaid",
      orderStatus: "pending",
    });

    res.status(201).json(newOrder);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Track order (by guest orderNumber and email or authenticated orderNumber)
router.get("/orders/track/:orderNumber", async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.query;
    const { orderNumber } = req.params;

    if (!orderNumber) {
      res.status(400).json({ error: "Order number is required" });
      return;
    }

    const query: any = { orderNumber };
    if (email) {
      query.userEmail = (email as string).toLowerCase().trim();
    }

    const order = await Order.findOne(query);
    if (!order) {
      res.status(404).json({ error: "Order not found. Check your order reference ID and email." });
      return;
    }

    res.json(order);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// User's own orders (requires authentication)
router.get("/orders/my", authenticateToken as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const orders = await Order.find({ userId: req.user?.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin list all orders
router.get("/admin/orders", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin update order
router.put("/admin/orders/:id", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { orderStatus, paymentStatus, transactionId } = req.body;
    const updateData: any = {};
    if (orderStatus) updateData.orderStatus = orderStatus;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (transactionId !== undefined) updateData.transactionId = transactionId;

    const updated = await Order.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!updated) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    // Sync to payment entry if payment is marked as paid
    if (paymentStatus === "paid" && transactionId) {
      const existingPayment = await Payment.findOne({ transactionId });
      if (!existingPayment) {
        await Payment.create({
          orderId: updated._id,
          userId: updated.userId || null,
          amount: updated.totalPrice,
          method: updated.paymentMethod,
          status: "completed",
          transactionId: transactionId,
        });
      }
    }

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- CLIENT PAYMENT ACTION ---
router.post("/payments/checkout", async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId, transactionId, senderAccount } = req.body;

    if (!orderId || !transactionId) {
      res.status(400).json({ error: "Order reference and transaction proof ID are required." });
      return;
    }

    const order = await Order.findById(orderId);
    if (!order) {
      res.status(400).json({ error: "Associated order could not be located." });
      return;
    }

    // Check if duplicate transaction reference
    const duplicateTx = await Payment.findOne({ transactionId });
    if (duplicateTx) {
      res.status(400).json({ error: "This transaction proof ID has already been submitted for evaluation." });
      return;
    }

    // Register a pending payment ledger
    const newPayment = await Payment.create({
      orderId: order._id,
      userId: order.userId || null,
      amount: order.totalPrice,
      method: order.paymentMethod,
      status: "pending", // Admin evaluates and completes
      transactionId,
      senderAccount: senderAccount || "",
    });

    // Update the associated order with transactionId and status is processing and payment status is paid or pending validation
    order.transactionId = transactionId;
    order.orderStatus = "processing";
    order.paymentStatus = "paid"; // In mock context, mark paid upon entering payment proof.
    await order.save();

    res.status(201).json({
      message: "Payment proof uploaded successfully! Our gaming operators are processing your credits recharge.",
      payment: newPayment,
      order,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin payments overview
router.get("/admin/payments", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const payments = await Payment.find().populate("orderId").sort({ createdAt: -1 });
    res.json(payments);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});


// --- ANALYTICS/STATS PIPELINE (DASHBOARD ANALYTICS) ---
router.get("/admin/analytics", authenticateToken as any, requireAdmin as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCategories = await Category.countDocuments();
    const totalProducts = await Product.countDocuments();
    
    const orders = await Order.find();
    
    let totalSales = 0;
    let pendingCount = 0;
    let completedCount = 0;
    let processingCount = 0;
    let cancelledCount = 0;

    orders.forEach((o) => {
      if (o.paymentStatus === "paid" || o.orderStatus === "completed") {
        totalSales += o.totalPrice;
      }
      if (o.orderStatus === "pending") pendingCount++;
      else if (o.orderStatus === "completed") completedCount++;
      else if (o.orderStatus === "processing") processingCount++;
      else if (o.orderStatus === "cancelled") cancelledCount++;
    });

    // Order analytics by day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    // Aggregation might crash if MongoDB connection is constrained, so we load using simple processing:
    const recentOrders = await Order.find({ createdAt: { $gte: sevenDaysAgo } });
    
    const salesTimelineMap: { [key: string]: { sales: number; count: number } } = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      salesTimelineMap[dayStr] = { sales: 0, count: 0 };
    }

    recentOrders.forEach((o) => {
      const dayStr = new Date(o.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      if (salesTimelineMap[dayStr]) {
        salesTimelineMap[dayStr].count += 1;
        if (o.paymentStatus === "paid" || o.orderStatus === "completed") {
          salesTimelineMap[dayStr].sales += o.totalPrice;
        }
      }
    });

    const salesTimeline = Object.keys(salesTimelineMap).map((day) => ({
      date: day,
      sales: Number(salesTimelineMap[day].sales.toFixed(2)),
      orders: salesTimelineMap[day].count,
    })).reverse();

    // Game distribution stats
    const gameDistributionMap: { [key: string]: number } = {};
    orders.forEach((o) => {
      gameDistributionMap[o.gameName] = (gameDistributionMap[o.gameName] || 0) + o.totalPrice;
    });

    const gameDistribution = Object.keys(gameDistributionMap).map((game) => ({
      name: game,
      value: Number(gameDistributionMap[game].toFixed(2)),
    }));

    // Recent 5 orders
    const recent5Orders = await Order.find().sort({ createdAt: -1 }).limit(5);

    res.json({
      summary: {
        totalUsers,
        totalCategories,
        totalProducts,
        totalOrders: orders.length,
        totalSales: Number(totalSales.toFixed(2)),
        counts: {
          pending: pendingCount,
          processing: processingCount,
          completed: completedCount,
          cancelled: cancelledCount,
        },
      },
      salesTimeline,
      gameDistribution,
      recentOrders: recent5Orders,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
