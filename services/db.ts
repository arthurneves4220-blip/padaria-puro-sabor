import { Order, Product } from '../types';

const DB_KEY = 'padaria_orders_db';
const PRODUCTS_DB_KEY = 'padaria_products_db';
const MAX_ORDERS_PER_SLOT = 5; 

// --- ORDERS LOGIC ---

const getOrders = (): Order[] => {
  const stored = localStorage.getItem(DB_KEY);
  return stored ? JSON.parse(stored) : [];
};

const saveOrders = (orders: Order[]) => {
  localStorage.setItem(DB_KEY, JSON.stringify(orders));
};

export const checkAvailability = (date: string, time: string): { available: boolean; message: string } => {
  const orders = getOrders();
  const targetHour = parseInt(time.split(':')[0]);

  const conflicts = orders.filter(order => {
    if (order.pickupDate !== date) return false;
    const orderHour = parseInt(order.pickupTime.split(':')[0]);
    return orderHour === targetHour;
  });

  if (conflicts.length >= MAX_ORDERS_PER_SLOT) {
    return { 
      available: false, 
      message: `Parece que estamos muito cheios em ${date} às ${time}. Poderia escolher outro horário?` 
    };
  }

  return { available: true, message: "Horário parece livre." };
};

export const createOrder = (customerName: string, items: string, date: string, time: string): { success: boolean; message: string } => {
  const newOrder: Order = {
    id: Math.random().toString(36).substr(2, 9).toUpperCase(),
    customerName,
    items,
    pickupDate: date,
    pickupTime: time,
    createdAt: Date.now()
  };

  const orders = getOrders();
  orders.push(newOrder);
  saveOrders(orders);

  return { 
    success: true, 
    message: `Pedido #${newOrder.id} enviado para a cozinha com sucesso.` 
  };
};

export const getAllOrders = (): Order[] => {
  return getOrders().sort((a, b) => b.createdAt - a.createdAt);
};

// --- PRODUCTS LOGIC ---

export const initializeProducts = (defaultProducts: Product[]) => {
  const stored = localStorage.getItem(PRODUCTS_DB_KEY);
  if (!stored) {
    localStorage.setItem(PRODUCTS_DB_KEY, JSON.stringify(defaultProducts));
  }
};

export const getStoredProducts = (): Product[] => {
  const stored = localStorage.getItem(PRODUCTS_DB_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const addProductToDb = (product: Product): void => {
  const products = getStoredProducts();
  products.push(product);
  localStorage.setItem(PRODUCTS_DB_KEY, JSON.stringify(products));
};

export const updateProductInDb = (updatedProduct: Product): void => {
  const products = getStoredProducts();
  const index = products.findIndex(p => p.id === updatedProduct.id);
  if (index !== -1) {
    products[index] = updatedProduct;
    localStorage.setItem(PRODUCTS_DB_KEY, JSON.stringify(products));
  }
};

export const deleteProductFromDb = (productId: string): void => {
  const products = getStoredProducts();
  // Ensure strict string comparison
  const filtered = products.filter(p => String(p.id) !== String(productId));
  localStorage.setItem(PRODUCTS_DB_KEY, JSON.stringify(filtered));
};