import { Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { categories } from '@/data/mockData';

interface PaymentFiltersProps {
  filters: {
    month: string;
    category: string;
    minAmount: string;
    maxAmount: string;
  };
  onFilterChange: (filters: PaymentFiltersProps['filters']) => void;
  onReset: () => void;
}

export function PaymentFilters({ filters, onFilterChange, onReset }: PaymentFiltersProps) {
  const months = [
    { value: '', label: 'All Months' },
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' },
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' },
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ];

  const hasActiveFilters = filters.month || filters.category || filters.minAmount || filters.maxAmount;

  return (
    <div className="flex flex-wrap items-center gap-3 p-4 bg-card rounded-xl border border-border">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Filter className="h-4 w-4" />
        <span className="text-sm font-medium">Filters</span>
      </div>

      <Select
        value={filters.month}
        onValueChange={(value) => onFilterChange({ ...filters, month: value })}
      >
        <SelectTrigger className="w-[140px] bg-secondary/50">
          <SelectValue placeholder="Month" />
        </SelectTrigger>
        <SelectContent>
          {months.map((month) => (
            <SelectItem key={month.value} value={month.value || 'all'}>
              {month.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.category}
        onValueChange={(value) => onFilterChange({ ...filters, category: value })}
      >
        <SelectTrigger className="w-[160px] bg-secondary/50">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Categories</SelectItem>
          {categories.map((cat) => (
            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex items-center gap-2">
        <Input
          type="number"
          placeholder="Min ₹"
          value={filters.minAmount}
          onChange={(e) => onFilterChange({ ...filters, minAmount: e.target.value })}
          className="w-24 bg-secondary/50"
        />
        <span className="text-muted-foreground">-</span>
        <Input
          type="number"
          placeholder="Max ₹"
          value={filters.maxAmount}
          onChange={(e) => onFilterChange({ ...filters, maxAmount: e.target.value })}
          className="w-24 bg-secondary/50"
        />
      </div>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onReset} className="text-muted-foreground">
          Clear filters
        </Button>
      )}
    </div>
  );
}
