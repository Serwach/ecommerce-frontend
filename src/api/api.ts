const BASE_URL = 'http://localhost:3000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  description?: string;
  imageUrl?: string;
}

export interface DeliveryMethod {
  id: number;
  name: string;
  code: string;
  price: number;
}

export interface PaymentMethod {
  id: number;
  name: string;
  code: string;
  description?: string;
}

export interface AddressData {
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface CartItem {
  productId: number;
  quantity: number;
}

export interface CreateOrderPayload {
  customerId?: number;
  userId?: number;
  items: CartItem[];
  billingAddress?: AddressData;
  shippingAddress?: AddressData;
  deliveryMethodId?: number;
  paymentMethodId?: number;
}

export const api = {
  register: (data: RegisterPayload) =>
    request<Customer>('/customers/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: LoginPayload) =>
    request<Customer>('/customers/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getProducts: () => request<Product[]>('/products'),

  getDeliveryMethods: () => request<DeliveryMethod[]>('/delivery-methods'),

  getPaymentMethods: () => request<PaymentMethod[]>('/payment-methods'),

  createOrder: (payload: CreateOrderPayload) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
