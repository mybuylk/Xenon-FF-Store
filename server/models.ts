import mongoose, { Schema, Document } from "mongoose";

// --- CATEGORY ---
export interface ICategory extends Document {
  name: string;
  description?: string;
  image: string;
  slug: string;
}

const CategorySchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String },
    image: { type: String, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
  },
  { timestamps: true }
);

// --- PRODUCT ---
export interface IPricingOption {
  optionId: string;
  name: string; // e.g. "86 Diamonds", "Weekly Diamond Pass"
  price: number; // e.g. 1.99
  originalPrice?: number; // e.g. 2.49 for strikeout discounts
  diamondCount: number; // e.g. 86
}

export interface IProduct extends Document {
  title: string;
  description: string;
  image: string;
  category: mongoose.Types.ObjectId | string; // Reference to Category
  status: "active" | "inactive";
  pricingOptions: IPricingOption[];
  gameName: string; // e.g. "Mobile Legends" (helps with checkout layout)
  requiresZoneId: boolean; // some games need zone ID, others just player ID
  instructions?: string;
}

const PricingOptionSchema = new Schema({
  optionId: { type: String, required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  diamondCount: { type: Number, required: true },
});

const ProductSchema: Schema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    image: { type: String, required: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    pricingOptions: { type: [PricingOptionSchema], required: true },
    gameName: { type: String, required: true },
    requiresZoneId: { type: Boolean, default: false },
    instructions: { type: String },
  },
  { timestamps: true }
);

// --- BANNER ---
export interface IBanner extends Document {
  title: string;
  subtitle?: string;
  image: string;
  link?: string;
  status: "active" | "inactive";
}

const BannerSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    subtitle: { type: String },
    image: { type: String, required: true },
    link: { type: String, default: "" },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

// --- USER ---
export interface IUser extends Document {
  username: string;
  email: string;
  password?: string;
  role: "user" | "admin";
}

const UserSchema: Schema = new Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true }
);

// --- ORDER ---
export interface IOrderProduct {
  productId: string;
  productTitle: string;
  optionName: string;
  price: number;
  quantity: number;
  diamondCount: number;
}

export interface IOrder extends Document {
  orderNumber: string;
  userId?: string; // Optional if guest, or linked User ID
  userEmail: string;
  gameName: string;
  playerId: string;
  zoneId?: string; // e.g. for MLBB
  server?: string;
  items: IOrderProduct[];
  totalPrice: number;
  paymentMethod: string;
  paymentStatus: "unpaid" | "paid" | "refunded";
  orderStatus: "pending" | "processing" | "completed" | "cancelled";
  transactionId?: string;
}

const OrderProductSchema = new Schema({
  productId: { type: String, required: true },
  productTitle: { type: String, required: true },
  optionName: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, default: 1 },
  diamondCount: { type: Number, required: true },
});

const OrderSchema: Schema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: false },
    userEmail: { type: String, required: true, lowercase: true, trim: true },
    gameName: { type: String, required: true },
    playerId: { type: String, required: true },
    zoneId: { type: String, default: "" },
    server: { type: String, default: "" },
    items: { type: [OrderProductSchema], required: true },
    totalPrice: { type: Number, required: true },
    paymentMethod: { type: String, required: true },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid", "refunded"],
      default: "unpaid",
    },
    orderStatus: {
      type: String,
      enum: ["pending", "processing", "completed", "cancelled"],
      default: "pending",
    },
    transactionId: { type: String, default: "" },
  },
  { timestamps: true }
);

// --- PAYMENT ---
export interface IPayment extends Document {
  orderId: mongoose.Types.ObjectId | string;
  userId?: string;
  amount: number;
  method: string;
  status: "pending" | "completed" | "failed";
  transactionId: string;
  senderAccount?: string; // e.g. player's mobile money/credit card alias
}

const PaymentSchema: Schema = new Schema(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: false },
    amount: { type: Number, required: true },
    method: { type: String, required: true },
    status: { type: String, enum: ["pending", "completed", "failed"], default: "pending" },
    transactionId: { type: String, required: true, unique: true },
    senderAccount: { type: String },
  },
  { timestamps: true }
);

// Check compiled models to prevent compilation reload errors
export const Category = (mongoose.models.Category || mongoose.model<ICategory>("Category", CategorySchema)) as any;
export const Product = (mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema)) as any;
export const Banner = (mongoose.models.Banner || mongoose.model<IBanner>("Banner", BannerSchema)) as any;
export const User = (mongoose.models.User || mongoose.model<IUser>("User", UserSchema)) as any;
export const Order = (mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema)) as any;
export const Payment = (mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema)) as any;
