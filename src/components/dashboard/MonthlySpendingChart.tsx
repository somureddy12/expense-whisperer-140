import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface MonthlySpendingChartProps {
  data: { month: string; amount: number }[];
}

export function MonthlySpendingChart({ data }: MonthlySpendingChartProps) {
  const formatCurrency = (value: number) => {
    if (value >= 1000) {
      return `₹${(value / 1000).toFixed(1)}k`;
    }
    return `₹${value}`;
  };

  return (
    <div className="chart-container animate-slide-up" style={{ animationDelay: '100ms' }}>
      <div className="mb-4">
        <h3 className="font-display text-lg font-semibold text-foreground">Monthly Spending</h3>
        <p className="text-sm text-muted-foreground">Your spending over the last 6 months</p>
      </div>
      
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis 
              dataKey="month" 
              axisLine={false} 
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              tickFormatter={formatCurrency}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
                      <p className="text-sm font-medium text-foreground">
                        ₹{payload[0].value?.toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground">{payload[0].payload.month}</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar 
              dataKey="amount" 
              fill="hsl(var(--accent))" 
              radius={[6, 6, 0, 0]}
              maxBarSize={50}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
