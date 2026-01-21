import { TrendingUp, Wallet, Receipt, PiggyBank } from 'lucide-react';
import { StatCard } from './StatCard';
import { MonthlySpendingChart } from './MonthlySpendingChart';
import { CategoryPieChart } from './CategoryPieChart';
import { DailyTrendChart } from './DailyTrendChart';
import { PaymentMethodChart } from './PaymentMethodChart';
import { TopCategoriesChart } from './TopCategoriesChart';
import { AIInsights } from './AIInsights';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import {
  getMonthlySpendingFromAPI,
  getCategorySpendingFromAPI,
  getDailySpendingFromAPI,
  getPaymentMethodSpendingFromAPI,
  getTotalSpendingFromAPI,
  getAverageSpendingFromAPI,
} from '@/services/expenseService';

export function Dashboard() {
  const { user, getNumericUserId } = useAuth();
  
  // Fetch data from backend API based on user ID
  const { data: totalSpending = 0, isLoading: loadingTotal } = useQuery({
    queryKey: ['totalSpending', user?.id],
    queryFn: () => getTotalSpendingFromAPI(getNumericUserId()),
    enabled: !!user?.id,
  });

  const { data: avgSpending = 0, isLoading: loadingAvg } = useQuery({
    queryKey: ['averageSpending', user?.id],
    queryFn: () => getAverageSpendingFromAPI(getNumericUserId()),
    enabled: !!user?.id,
  });

  const { data: monthlyData = [], isLoading: loadingMonthly } = useQuery({
    queryKey: ['monthlySpending', user?.id],
    queryFn: () => getMonthlySpendingFromAPI(getNumericUserId()),
    enabled: !!user?.id,
  });

  const { data: categoryData = [], isLoading: loadingCategory } = useQuery({
    queryKey: ['categorySpending', user?.id],
    queryFn: () => getCategorySpendingFromAPI(getNumericUserId()),
    enabled: !!user?.id,
  });

  const { data: dailyData = [], isLoading: loadingDaily } = useQuery({
    queryKey: ['dailySpending', user?.id],
    queryFn: () => getDailySpendingFromAPI(getNumericUserId()),
    enabled: !!user?.id,
  });

  const { data: paymentMethodData = [], isLoading: loadingPaymentMethod } = useQuery({
    queryKey: ['paymentMethodSpending', user?.id],
    queryFn: () => getPaymentMethodSpendingFromAPI(getNumericUserId()),
    enabled: !!user?.id,
  });

  const isLoading = loadingTotal || loadingAvg || loadingMonthly || loadingCategory || loadingDaily || loadingPaymentMethod;

  // Calculate this month spending from monthly data
  const thisMonthTotal = monthlyData.length > 0 ? monthlyData[monthlyData.length - 1]?.amount || 0 : 0;
  const totalTransactions = dailyData.reduce((sum, day) => day.amount > 0 ? sum + 1 : sum, 0);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-80 bg-muted rounded-xl animate-pulse" />
          <div className="h-80 bg-muted rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* AI Insights */}
      <AIInsights />

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Spending"
          value={`₹${totalSpending.toLocaleString()}`}
          subtitle="All time"
          icon={Wallet}
          delay={0}
        />
        <StatCard
          title="This Month"
          value={`₹${thisMonthTotal.toLocaleString()}`}
          icon={TrendingUp}
          trend={{ value: 12, isPositive: false }}
          delay={50}
        />
        <StatCard
          title="Transactions"
          value={totalTransactions.toString()}
          subtitle="Total payments"
          icon={Receipt}
          delay={100}
        />
        <StatCard
          title="Avg. Transaction"
          value={`₹${Math.round(avgSpending).toLocaleString()}`}
          icon={PiggyBank}
          delay={150}
        />
      </div>

      {/* Charts Grid */}
      <MonthlySpendingChart data={monthlyData} />
      <CategoryPieChart data={categoryData} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DailyTrendChart data={dailyData} />
        </div>
        <PaymentMethodChart data={paymentMethodData} />
      </div>

      <TopCategoriesChart data={categoryData} />
    </div>
  );
}
