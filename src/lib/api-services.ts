import apiClient from './api';
import { Payment } from '@/data/mockData';

export interface PaymentRequest {
  amount: number;
  category: string;
  paymentMethod: string;
  description: string;
  date: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
  };
  totalElements: number;
  totalPages: number;
}

// Payment endpoints
export const paymentApi = {
  getAllPayments: async (page = 0, size = 10, sortBy = 'date', direction = 'DESC') => {
    const response = await apiClient.get<PaginatedResponse<Payment>>(
      `/payments?page=${page}&size=${size}&sortBy=${sortBy}&direction=${direction}`
    );
    return response.data;
  },

  getPaymentById: async (id: string | number) => {
    const response = await apiClient.get<Payment>(`/payments/${id}`);
    return response.data;
  },

  createPayment: async (payment: PaymentRequest) => {
    const response = await apiClient.post<Payment>('/payments', payment);
    return response.data;
  },

  updatePayment: async (id: string | number, payment: PaymentRequest) => {
    const response = await apiClient.put<Payment>(`/payments/${id}`, payment);
    return response.data;
  },

  deletePayment: async (id: string | number) => {
    await apiClient.delete(`/payments/${id}`);
  },

  getPaymentsByCategory: async (category: string) => {
    const response = await apiClient.get<Payment[]>(`/payments/filter/by-category?category=${category}`);
    return response.data;
  },

  getPaymentsByDateRange: async (startDate: string, endDate: string) => {
    const response = await apiClient.get<Payment[]>(
      `/payments/filter/by-date-range?startDate=${startDate}&endDate=${endDate}`
    );
    return response.data;
  },

  getPaymentsByAmountRange: async (minAmount: number, maxAmount: number) => {
    const response = await apiClient.get<Payment[]>(
      `/payments/filter/by-amount-range?minAmount=${minAmount}&maxAmount=${maxAmount}`
    );
    return response.data;
  },
};

// Analytics endpoints
export const analyticsApi = {
  getAnalyticsSummary: async () => {
    const response = await apiClient.get('/analytics/summary');
    return response.data;
  },

  getDailySpending: async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const response = await apiClient.get(`/analytics/daily-spending${params.toString() ? '?' + params.toString() : ''}`);
    return response.data;
  },

  getMonthlySpendings: async (year?: number) => {
    const params = year ? `?year=${year}` : '';
    const response = await apiClient.get(`/analytics/monthly-spending${params}`);
    return response.data;
  },

  getCategorySpending: async () => {
    const response = await apiClient.get('/analytics/category-spending');
    return response.data;
  },

  getTopCategories: async (limit = 5) => {
    const response = await apiClient.get(`/analytics/top-categories?limit=${limit}`);
    return response.data;
  },

  getPaymentMethodSpending: async () => {
    const response = await apiClient.get('/analytics/payment-methods');
    return response.data;
  },
};
