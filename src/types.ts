export interface IUser {
  _id: string;
  username: string;
  email: string;
  role: "user" | "admin";
  createdAt: string;
}

export interface ICategory {
  _id: string;
  name: string;
  description?: string;
  image: string;
  slug: string;
}

export interface IPricingOption {
  optionId: string;
  name: string;
  price: number;
  originalPrice?: number;
  diamondCount: number;
}

export interface IProduct {
  _id: string;
  title: string;
  description: string;
  image: string;
  category: ICategory | string;
  status: "active" | "inactive";
  pricingOptions: IPricingOption[];
  gameName: string;
  requiresZoneId: boolean;
  instructions?: string;
}

export interface IBanner {
  _id: string;
  title: string;
  subtitle?: string;
  image: string;
  link?: string;
  status: "active" | "inactive";
}

export interface IOrderProduct {
  productId: string;
  productTitle: string;
  optionName: string;
  price: number;
  quantity: number;
  diamondCount: number;
}

export interface IOrder {
  _id: string;
  orderNumber: string;
  userId?: string;
  userEmail: string;
  gameName: string;
  playerId: string;
  zoneId?: string;
  server?: string;
  items: IOrderProduct[];
  totalPrice: number;
  paymentMethod: string;
  paymentStatus: "unpaid" | "paid" | "refunded";
  orderStatus: "pending" | "processing" | "completed" | "cancelled";
  transactionId?: string;
  createdAt: string;
}

export interface IPayment {
  _id: string;
  orderId: IOrder | string;
  userId?: string;
  amount: number;
  method: string;
  status: "pending" | "completed" | "failed";
  transactionId: string;
  senderAccount?: string;
  createdAt: string;
}

export interface ICartItem {
  product: IProduct;
  selectedOption: IPricingOption;
  quantity: number;
  // Topup details
  playerId: string;
  zoneId?: string;
  server?: string;
}
