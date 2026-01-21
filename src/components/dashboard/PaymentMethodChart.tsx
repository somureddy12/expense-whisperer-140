import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { CreditCard, Smartphone, Wallet, Banknote } from 'lucide-react';

interface PaymentMethodChartProps {
  data: { method: string; amount: number; color: string }[];
}

const methodIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  'UPI': Smartphone,
  'Card': CreditCard,
  'Cash': Banknote,
  'Wallet': Wallet,
};

export function PaymentMethodChart({ data }: PaymentMethodChartProps) {
  const total = data.reduce((sum, item) => sum + item.amount, 0);

  const COLORS = [
    'hsl(var(--chart-1))',
    'hsl(var(--chart-2))',
    'hsl(var(--chart-3))',
    'hsl(var(--chart-4))',
  ];

  return (
    <div className="chart-container animate-slide-up" style={{ animationDelay: '400ms' }}>
      <div className="mb-4">
        <h3 className="font-display text-lg font-semibold text-foreground">Payment Methods</h3>
        <p className="text-sm text-muted-foreground">How you pay</p>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="h-[180px] w-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={3}
                dataKey="amount"
                nameKey="method"
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={data[index].color || COLORS[index % COLORS.length]} />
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
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 space-y-3">
          {data.map((item, index) => {
            const Icon = methodIcons[item.method] || CreditCard;
            const percent = ((item.amount / total) * 100).toFixed(0);
            
            return (
              <div key={item.method} className="flex items-center gap-3">
                <div 
                  className="rounded-lg p-2"
                  style={{ backgroundColor: `${item.color || COLORS[index]}20` }}
                >
                  <Icon className="h-4 w-4" style={{ color: item.color || COLORS[index] }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-foreground truncate">{item.method}</p>
                    <p className="text-sm text-muted-foreground">{percent}%</p>
                  </div>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-secondary">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ 
                        width: `${percent}%`,
                        backgroundColor: item.color || COLORS[index]
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
