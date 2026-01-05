import { TrendingUp, Wallet, Receipt, PiggyBank } from 'lucide-react';
import { StatCard } from './StatCard';
import { MonthlySpendingChart } from './MonthlySpendingChart';
import { CategoryPieChart } from './CategoryPieChart';
import { DailyTrendChart } from './DailyTrendChart';
import { PaymentMethodChart } from './PaymentMethodChart';
import { TopCategoriesChart } from './TopCategoriesChart';
import { AIInsights } from './AIInsights';
import { mockPayments, getTotalSpending, getAverageSpending } from '@/data/mockData';

export function Dashboard() {
  const totalSpending = getTotalSpending(mockPayments);
  const avgSpending = getAverageSpending(mockPayments);
  const thisMonthPayments = mockPayments.filter(p => {
    const paymentDate = new Date(p.date);
    const now = new Date();
    return paymentDate.getMonth() === now.getMonth() && paymentDate.getFullYear() === now.getFullYear();
  });
  const thisMonthTotal = getTotalSpending(thisMonthPayments);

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
          value={mockPayments.length.toString()}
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
      <div className="grid gap-6 lg:grid-cols-2">
        <MonthlySpendingChart />
        <CategoryPieChart />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DailyTrendChart />
        </div>
        <PaymentMethodChart />
      </div>

      <TopCategoriesChart />
    </div>
  );
}