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

// Generate mock payments for the last 6 months
const generateMockPayments = (): Payment[] => {
  const payments: Payment[] = [];
  const now = new Date();
  
  const descriptions: Record<string, string[]> = {
    'Food & Dining': ['Grocery shopping', 'Restaurant dinner', 'Coffee shop', 'Food delivery', 'Lunch at work'],
    'Travel': ['Uber ride', 'Metro card recharge', 'Flight booking', 'Hotel stay', 'Fuel'],
    'Rent': ['Monthly rent', 'Apartment deposit'],
    'Shopping': ['Amazon order', 'Clothing purchase', 'Electronics', 'Home decor', 'Gifts'],
    'Bills & Utilities': ['Electricity bill', 'Internet bill', 'Phone bill', 'Water bill', 'Gas bill'],
    'Entertainment': ['Netflix subscription', 'Movie tickets', 'Concert tickets', 'Gaming subscription', 'Spotify'],
    'Healthcare': ['Doctor visit', 'Pharmacy', 'Health insurance', 'Gym membership'],
    'Education': ['Online course', 'Books', 'Certification exam'],
    'Personal Care': ['Haircut', 'Spa treatment', 'Skincare products'],
    'Other': ['Miscellaneous', 'ATM withdrawal', 'Bank charges'],
  };

  for (let i = 0; i < 150; i++) {
    const daysAgo = Math.floor(Math.random() * 180);
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);
    
    const category = categories[Math.floor(Math.random() * categories.length)];
    const method = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
    const descList = descriptions[category] || descriptions['Other'];
    
    let amount: number;
    switch (category) {
      case 'Rent':
        amount = Math.floor(Math.random() * 5000) + 10000;
        break;
      case 'Bills & Utilities':
        amount = Math.floor(Math.random() * 3000) + 500;
        break;
      case 'Travel':
        amount = Math.floor(Math.random() * 5000) + 200;
        break;
      case 'Food & Dining':
        amount = Math.floor(Math.random() * 1500) + 100;
        break;
      default:
        amount = Math.floor(Math.random() * 2000) + 50;
    }

    payments.push({
      id: `pay_${i + 1}`,
      amount,
      category,
      paymentMethod: method,
      description: descList[Math.floor(Math.random() * descList.length)],
      date: date.toISOString().split('T')[0],
    });
  }

  return payments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const mockPayments = generateMockPayments();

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
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    last30Days[dateStr] = 0;
  }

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
