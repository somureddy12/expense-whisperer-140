export interface Payment {
  id: string;
  amount: number;
  category: string;
  paymentMethod: string;
  description: string;
  date: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  joinedDate: string;
}

export const categories = [
  'Food & Dining',
  'Travel',
  'Rent',
  'Shopping',
  'Bills & Utilities',
  'Entertainment',
  'Healthcare',
  'Education',
  'Personal Care',
  'Other',
] as const;

export const paymentMethods = ['UPI', 'Card', 'Cash', 'Wallet'] as const;

export const categoryColors: Record<string, string> = {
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

export const mockUser: User = {
  id: '1',
  name: 'Alex Johnson',
  email: 'alex.johnson@example.com',
  joinedDate: '2024-01-15',
};

// Generate mock payments with consistent data for each month
const generateMockPayments = (): Payment[] => {
  const payments: Payment[] = [];
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  
  // Helper to format date as YYYY-MM-DD
  const formatDate = (year: number, month: number, day: number) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  // Generate payments for the last 6 months
  for (let monthOffset = 0; monthOffset < 6; monthOffset++) {
    const targetMonth = (currentMonth - monthOffset + 12) % 12;
    const targetYear = currentMonth - monthOffset >= 0 ? currentYear : currentYear - 1;
    const daysInMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
    
    // Rent - 1st of each month
    payments.push({
      id: `pay_${payments.length + 1}`,
      amount: 25000,
      category: 'Rent',
      paymentMethod: 'UPI',
      description: 'Monthly apartment rent',
      date: formatDate(targetYear, targetMonth, 1),
    });

    // Electricity bill - 5th of each month
    payments.push({
      id: `pay_${payments.length + 1}`,
      amount: 1800,
      category: 'Bills & Utilities',
      paymentMethod: 'UPI',
      description: 'Monthly electricity bill',
      date: formatDate(targetYear, targetMonth, 5),
    });

    // Internet bill - 10th of each month
    payments.push({
      id: `pay_${payments.length + 1}`,
      amount: 999,
      category: 'Bills & Utilities',
      paymentMethod: 'Card',
      description: 'Internet subscription',
      date: formatDate(targetYear, targetMonth, 10),
    });

    // Phone bill - 15th of each month
    payments.push({
      id: `pay_${payments.length + 1}`,
      amount: 599,
      category: 'Bills & Utilities',
      paymentMethod: 'UPI',
      description: 'Mobile phone bill',
      date: formatDate(targetYear, targetMonth, 15),
    });

    // Netflix - 20th of each month
    payments.push({
      id: `pay_${payments.length + 1}`,
      amount: 399,
      category: 'Entertainment',
      paymentMethod: 'UPI',
      description: 'Netflix subscription',
      date: formatDate(targetYear, targetMonth, 20),
    });

    // Grocery shopping - multiple times per month
    const groceryDays = [3, 8, 12, 18, 23, 28];
    groceryDays.forEach(day => {
      if (day <= daysInMonth) {
        payments.push({
          id: `pay_${payments.length + 1}`,
          amount: 2500 + (day * 50), // Vary slightly based on day
          category: 'Food & Dining',
          paymentMethod: 'UPI',
          description: 'Grocery shopping',
          date: formatDate(targetYear, targetMonth, day),
        });
      }
    });

    // Restaurant dinners - twice per month
    payments.push({
      id: `pay_${payments.length + 1}`,
      amount: 1500,
      category: 'Food & Dining',
      paymentMethod: 'Card',
      description: 'Weekend dinner date',
      date: formatDate(targetYear, targetMonth, Math.min(7, daysInMonth)),
    });

    payments.push({
      id: `pay_${payments.length + 1}`,
      amount: 2000,
      category: 'Food & Dining',
      paymentMethod: 'Card',
      description: 'Family dinner outing',
      date: formatDate(targetYear, targetMonth, Math.min(21, daysInMonth)),
    });

    // Office lunch - 3 times per week (roughly 12 per month)
    const lunchDays = [2, 4, 6, 9, 11, 13, 16, 18, 20, 23, 25, 27];
    lunchDays.forEach(day => {
      if (day <= daysInMonth) {
        payments.push({
          id: `pay_${payments.length + 1}`,
          amount: 250,
          category: 'Food & Dining',
          paymentMethod: 'UPI',
          description: 'Office lunch',
          date: formatDate(targetYear, targetMonth, day),
        });
      }
    });

    // Uber/Metro - weekly
    const travelDays = [6, 13, 20, 27];
    travelDays.forEach(day => {
      if (day <= daysInMonth) {
        payments.push({
          id: `pay_${payments.length + 1}`,
          amount: 450,
          category: 'Travel',
          paymentMethod: 'UPI',
          description: 'Weekly commute',
          date: formatDate(targetYear, targetMonth, day),
        });
      }
    });

    // Shopping - twice per month
    payments.push({
      id: `pay_${payments.length + 1}`,
      amount: 3500,
      category: 'Shopping',
      paymentMethod: 'Card',
      description: 'Clothing shopping',
      date: formatDate(targetYear, targetMonth, Math.min(14, daysInMonth)),
    });

    payments.push({
      id: `pay_${payments.length + 1}`,
      amount: 2000,
      category: 'Shopping',
      paymentMethod: 'UPI',
      description: 'Household items',
      date: formatDate(targetYear, targetMonth, Math.min(25, daysInMonth)),
    });

    // Healthcare - once per month
    payments.push({
      id: `pay_${payments.length + 1}`,
      amount: 500,
      category: 'Healthcare',
      paymentMethod: 'Card',
      description: 'Pharmacy medicines',
      date: formatDate(targetYear, targetMonth, Math.min(22, daysInMonth)),
    });

    // Personal care - once per month
    payments.push({
      id: `pay_${payments.length + 1}`,
      amount: 800,
      category: 'Personal Care',
      paymentMethod: 'UPI',
      description: 'Salon visit',
      date: formatDate(targetYear, targetMonth, Math.min(16, daysInMonth)),
    });

    // Education - once per month
    payments.push({
      id: `pay_${payments.length + 1}`,
      amount: 1500,
      category: 'Education',
      paymentMethod: 'Card',
      description: 'Online course',
      date: formatDate(targetYear, targetMonth, Math.min(19, daysInMonth)),
    });

    // Entertainment - once per month
    payments.push({
      id: `pay_${payments.length + 1}`,
      amount: 600,
      category: 'Entertainment',
      paymentMethod: 'UPI',
      description: 'Movie tickets',
      date: formatDate(targetYear, targetMonth, Math.min(26, daysInMonth)),
    });
  }

  return payments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

// Use dynamically generated payments based on current date
export const mockPayments: Payment[] = generateMockPayments();

// Analytics helpers
export const getMonthlySpending = (payments: Payment[]) => {
  const monthlyData: Record<string, number> = {};
  
  payments.forEach((payment) => {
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

export const getCategorySpending = (payments: Payment[]) => {
  const categoryData: Record<string, number> = {};
  
  payments.forEach((payment) => {
    categoryData[payment.category] = (categoryData[payment.category] || 0) + payment.amount;
  });

  return Object.entries(categoryData)
    .map(([category, amount]) => ({
      category,
      amount,
      color: categoryColors[category],
    }))
    .sort((a, b) => b.amount - a.amount);
};

export const getDailySpending = (payments: Payment[]) => {
  const last30Days: Record<string, number> = {};
  const now = new Date();
  
  // Create entries for each of the last 30 days
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    last30Days[dateStr] = 0;
  }

  // Sum up payments for each date
  payments.forEach((payment) => {
    if (last30Days.hasOwnProperty(payment.date)) {
      last30Days[payment.date] += payment.amount;
    }
  });

  return Object.entries(last30Days).map(([date, amount]) => ({
    date: new Date(date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
    amount,
  }));
};

export const getPaymentMethodDistribution = (payments: Payment[]) => {
  const methodData: Record<string, number> = {};
  
  payments.forEach((payment) => {
    methodData[payment.paymentMethod] = (methodData[payment.paymentMethod] || 0) + payment.amount;
  });

  const colors = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];
  
  return Object.entries(methodData).map(([method, amount], index) => ({
    method,
    amount,
    color: colors[index % colors.length],
  }));
};

export const getTotalSpending = (payments: Payment[]) => {
  return payments.reduce((sum, payment) => sum + payment.amount, 0);
};

export const getAverageSpending = (payments: Payment[]) => {
  if (payments.length === 0) return 0;
  return getTotalSpending(payments) / payments.length;
};

