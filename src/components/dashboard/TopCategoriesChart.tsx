import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface TopCategoriesChartProps {
  data: { category: string; amount: number; color: string }[];
}

export function TopCategoriesChart({ data }: TopCategoriesChartProps) {
  const displayData = data.slice(0, 5);
  
  const COLORS = [
    'hsl(var(--chart-1))',
    'hsl(var(--chart-2))',
    'hsl(var(--chart-3))',
    'hsl(var(--chart-4))',
    'hsl(var(--chart-5))',
  ];

  const formatCurrency = (value: number) => {
    if (value >= 1000) {
      return `₹${(value / 1000).toFixed(1)}k`;
    }
    return `₹${value}`;
  };

  return (
    <div className="chart-container animate-slide-up" style={{ animationDelay: '500ms' }}>
      <div className="mb-4">
        <h3 className="font-display text-lg font-semibold text-foreground">Top Spending Categories</h3>
        <p className="text-sm text-muted-foreground">Your biggest expense areas</p>
      </div>
      
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={displayData} 
            layout="vertical"
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
            <XAxis 
              type="number"
              axisLine={false} 
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              tickFormatter={formatCurrency}
            />
            <YAxis 
              type="category"
              dataKey="category"
              axisLine={false} 
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
              width={100}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
                      <p className="text-sm font-medium text-foreground">
                        {payload[0].payload.category}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        ₹{(payload[0].value as number).toLocaleString()}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar 
              dataKey="amount" 
              radius={[0, 6, 6, 0]}
              maxBarSize={30}
            >
              {displayData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={displayData[index].color || COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
