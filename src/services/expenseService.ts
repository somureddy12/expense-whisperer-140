import apiClient from '@/lib/api';
import { Payment } from '@/data/mockData';

// Types matching backend
export interface ExpenseDTO {
  id: number;
  userId: number;
  amount: number;
  category: string;
  description: string;
  paymentMethod: string;
  expenseDate: string;
}

export interface MonthlySpending {
  month: string;
  amount: number;
}

export interface CategorySpending {
  category: string;
  amount: number;
  color: string;
}

export interface DailySpending {
  date: string;
  amount: number;
}

export interface PaymentMethodSpending {
  method: string;
  amount: number;
  color: string;
}

// Convert backend ExpenseDTO to frontend Payment
export const convertToPayment = (expense: ExpenseDTO): Payment => ({
  id: expense.id.toString(),
  amount: Number(expense.amount),
  category: expense.category,
  paymentMethod: expense.paymentMethod,
  description: expense.description,
  date: expense.expenseDate,
});

// Convert frontend Payment to backend ExpenseDTO
export const convertToExpenseDTO = (payment: Partial<Payment>, userId: number): Partial<ExpenseDTO> => ({
  userId,
  amount: payment.amount ? Number(payment.amount) : undefined,
  category: payment.category,
  paymentMethod: payment.paymentMethod,
  description: payment.description,
  expenseDate: payment.date,
});

// Expense API endpoints
export const expenseApi = {
  // Get all expenses for a user
  getExpensesByUserId: async (userId: number): Promise<Payment[]> => {
    const response = await apiClient.get<ExpenseDTO[]>(`/expenses/user/${userId}`);
    return response.data.map(convertToPayment);
  },

  // Add new expense
  addExpense: async (payment: Partial<Payment>, userId: number): Promise<Payment> => {
    const response = await apiClient.post<ExpenseDTO>('/expenses', convertToExpenseDTO(payment, userId));
    return convertToPayment(response.data);
  },

  // Update expense
  updateExpense: async (id: number, payment: Partial<Payment>): Promise<Payment> => {
    const response = await apiClient.put<ExpenseDTO>(`/expenses/${id}`, payment);
    return convertToPayment(response.data);
  },

  // Delete expense
  deleteExpense: async (id: number): Promise<void> => {
    await apiClient.delete(`/expenses/${id}`);
  },
};

// Analytics functions
export const getMonthlySpendingFromAPI = async (userId: number): Promise<MonthlySpending[]> => {
  const expenses = await expenseApi.getExpensesByUserId(userId);
  
  const monthlyData: Record<string, number> = {};
  
  expenses.forEach((payment) => {
    const month = payment.date.substring(0, 7);
    monthlyData[month] = (monthlyData[month] || 0) + payment.amount;
  });

  return Object.entries(monthlyData)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, amount]) => ({
      month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      amount,
    }));
};

export const getCategorySpendingFromAPI = async (userId: number): Promise<CategorySpending[]> => {
  const expenses = await expenseApi.getExpensesByUserId(userId);
  
  const categoryData: Record<string, number> = {};
  const categoryColors: Record<string, string> = {
    'Food & Dining': 'hsl(var(--chart-1))',
    'Travel': 'hsl(var(--chart-2))',
    'Rent': 'hsl(var(--chart-3))',
    'Shopping': 'hsl(var(--chart-4))',
    'Bills & Utilities': 'hsl(var(--chart-5))',
    'Entertainment': 'hsl(var(--chart-6))',
    'Healthcare': 'hsl(168, 76%, 46%)',
    'Education': 'hsl(222, 47%, 50%)',
    'Personal Care': 'hsl(280, 65%, 50%)',
    'Other': 'hsl(215, 16%, 47%)',
  };
  
  expenses.forEach((payment) => {
    categoryData[payment.category] = (categoryData[payment.category] || 0) + payment.amount;
  });

  return Object.entries(categoryData)
    .map(([category, amount]) => ({
      category,
      amount,
      color: categoryColors[category] || 'hsl(var(--chart-1))',
    }))
    .sort((a, b) => b.amount - a.amount);
};

export const getDailySpendingFromAPI = async (userId: number): Promise<DailySpending[]> => {
  const expenses = await expenseApi.getExpensesByUserId(userId);
  
  const last30Days: Record<string, number> = {};
  const now = new Date();
  
  // Create entries for each of the last 30 days
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    last30Days[dateStr] = 0;
  }

  // Sum up expenses for each date
  expenses.forEach((payment) => {
    if (last30Days.hasOwnProperty(payment.date)) {
      last30Days[payment.date] += payment.amount;
    }
  });

  return Object.entries(last30Days).map(([date, amount]) => ({
    date: new Date(date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
    amount,
  }));
};

export const getPaymentMethodSpendingFromAPI = async (userId: number): Promise<PaymentMethodSpending[]> => {
  const expenses = await expenseApi.getExpensesByUserId(userId);
  
  const methodData: Record<string, number> = {};
  const colors = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];
  
  expenses.forEach((payment) => {
    methodData[payment.paymentMethod] = (methodData[payment.paymentMethod] || 0) + payment.amount;
  });

  return Object.entries(methodData).map(([method, amount], index) => ({
    method,
    amount,
    color: colors[index % colors.length],
  }));
};

export const getTotalSpendingFromAPI = async (userId: number): Promise<number> => {
  const expenses = await expenseApi.getExpensesByUserId(userId);
  return expenses.reduce((sum, payment) => sum + payment.amount, 0);
};

export const getAverageSpendingFromAPI = async (userId: number): Promise<number> => {
  const expenses = await expenseApi.getExpensesByUserId(userId);
  if (expenses.length === 0) return 0;
  const total = expenses.reduce((sum, payment) => sum + payment.amount, 0);
  return total / expenses.length;
};

// Export functions for CSV and PDF
export const exportToCSV = (payments: Payment[], filename: string = 'expenses.csv'): void => {
  if (payments.length === 0) {
    alert('No expenses to export');
    return;
  }

  const headers = ['Date', 'Category', 'Description', 'Payment Method', 'Amount'];
  const rows = payments.map(payment => [
    payment.date,
    payment.category,
    payment.description,
    payment.paymentMethod,
    payment.amount.toFixed(2)
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToPDF = async (payments: Payment[], userName: string = 'User', filename: string = 'expenses.pdf'): Promise<void> => {
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;

  if (payments.length === 0) {
    alert('No expenses to export');
    return;
  }

  const doc = new jsPDF();

  // Add title
  doc.setFontSize(20);
  doc.setTextColor(40, 40, 40);
  doc.text('Expense Report', 14, 22);

  // Add user info and date
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated for: ${userName}`, 14, 30);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 36);
  doc.text(`Total Expenses: ${payments.length}`, 14, 42);
  doc.text(`Total Amount: ₹${payments.reduce((sum, p) => sum + p.amount, 0).toLocaleString()}`, 14, 48);

  // Add expense table
  const tableData = payments.map(payment => [
    payment.date,
    payment.category,
    payment.description,
    payment.paymentMethod,
    `₹${payment.amount.toFixed(2)}`
  ]);

  (doc as any).autoTable({
    head: [['Date', 'Category', 'Description', 'Payment Method', 'Amount']],
    body: tableData,
    startY: 55,
    theme: 'striped',
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: 255,
      fontStyle: 'bold'
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250]
    },
    styles: {
      fontSize: 9,
      cellPadding: 4
    },
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 35 },
      2: { cellWidth: 50 },
      3: { cellWidth: 35 },
      4: { cellWidth: 30, halign: 'right' }
    }
  });

  // Add category summary
  const finalY = (doc as any).lastAutoTable.finalY + 15;
  doc.setFontSize(14);
  doc.setTextColor(40, 40, 40);
  doc.text('Spending by Category', 14, finalY);

  // Calculate category totals
  const categoryTotals: Record<string, number> = {};
  payments.forEach(p => {
    categoryTotals[p.category] = (categoryTotals[p.category] || 0) + p.amount;
  });

  const categoryData = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .map(([category, amount]) => [
      category,
      `₹${amount.toFixed(2)}`,
      `${((amount / payments.reduce((sum, p) => sum + p.amount, 0)) * 100).toFixed(1)}%`
    ]);

  (doc as any).autoTable({
    head: [['Category', 'Amount', 'Percentage']],
    body: categoryData,
    startY: finalY + 5,
    theme: 'grid',
    headStyles: {
      fillColor: [16, 185, 129],
      textColor: 255,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 10,
      cellPadding: 5
    },
    columnStyles: {
      1: { halign: 'right' },
      2: { halign: 'right' }
    }
  });

  doc.save(filename);
};

