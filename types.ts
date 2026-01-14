export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'paes' | 'bolos' | 'salgados' | 'doces';
  image: string;
  status: 'available' | 'sold_out' | 'preparing';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string; // Base64 string for user uploads
  isSummary?: boolean; // Flag to indicate if this message contains the order summary
}

export interface GeminiConfig {
  apiKey: string;
}

export interface Order {
  id: string;
  customerName: string;
  items: string; // Serialized list of items or description
  pickupDate: string; // Format YYYY-MM-DD
  pickupTime: string; // Format HH:MM
  createdAt: number;
}