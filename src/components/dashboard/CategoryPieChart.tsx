import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface CategoryPieChartProps {
  data: { category: string; amount: number; color: string }[];
}

export function CategoryPieChart({ data }: CategoryPieChartProps) {
  const displayData = data.slice(0, 6);
  
  const COLORS = [
    'hsl(var(--chart-1))',
    'hsl(var(--chart-2))',
    'hsl(var(--chart-3))',
    'hsl(var(--chart-4))',
    'hsl(var(--chart-5))',
    'hsl(var(--chart-6))',
  ];

  const total = displayData.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="chart-container animate-slide-up" style={{ animationDelay: '200ms' }}>
      <div className="mb-4">
        <h3 className="font-display text-lg font-semibold text-foreground">Category Breakdown</h3>
        <p className="text-sm text-muted-foreground">Where your money goes</p>
      </div>
      
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={displayData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="amount"
              nameKey="category"
            >
              {displayData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={displayData[index].color || COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const percent = ((payload[0].value as number / total) * 100).toFixed(1);
                  return (
                    <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
                      <p className="text-sm font-medium text-foreground">
                        {payload[0].name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        ₹{(payload[0].value as number).toLocaleString()} ({percent}%)
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend
              layout="vertical"
              align="right"
              verticalAlign="middle"
              iconType="circle"
              iconSize={8}
              formatter={(value) => (
                <span className="text-xs text-muted-foreground">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
