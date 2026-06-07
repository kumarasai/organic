export interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: string;
  brand: string;
  price: number;
  discountPrice?: number;
  costPrice: number;
  quantity: number; // Linked directly with inventory
  status: 'active' | 'draft' | 'archived';
  images: string[];
  rating: number;
  reviews: Review[];
  certifications: string[]; // e.g. "USDA Organic", "Non-GMO", "Fair Trade"
  tags: string[];
  benefits: string[];
  ingredients: string[];
  origin?: string;
  expiryDate?: string;
}

export type InventoryStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  reorderLevel: number;
  supplier: string;
  status: InventoryStatus;
  lastUpdated: string;
}

export interface Address {
  name: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export interface TimelineEvent {
  status: OrderStatus;
  title: string;
  description: string;
  timestamp: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  status: OrderStatus;
  shippingAddress: Address;
  billingAddress: Address;
  paymentMethod: 'credit_card' | 'paypal' | 'apple_pay' | 'cash_on_delivery';
  deliveryMethod: 'standard' | 'express';
  timeline: TimelineEvent[];
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  timestamp: string;
  ipAddress?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'enabled' | 'disabled';
  ordersCount: number;
  totalSpent: number;
  activityLogs: ActivityLog[];
  registeredAt: string;
  addresses: Address[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string; // Supporting nested categories
  description?: string;
  image?: string;
  status: 'active' | 'inactive';
}

export type UserRole = 'customer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  token?: string;
  profileImage?: string;
}

export interface SupportQuery {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'pending' | 'resolved' | 'ignored';
  createdAt: string;
  updatedAt: string;
}

