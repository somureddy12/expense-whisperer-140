import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, CreditCard, Smartphone, Wallet, Banknote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Payment, categoryColors } from '@/data/mockData';
import { cn } from '@/lib/utils';

interface PaymentsTableProps {
  payments: Payment[];
  filters: {
    month: string;
    category: string;
    minAmount: string;
    maxAmount: string;
  };
}

const methodIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  'UPI': Smartphone,
  'Card': CreditCard,
  'Cash': Banknote,
  'Wallet': Wallet,
};

const ITEMS_PER_PAGE = 10;

export function PaymentsTable({ payments, filters }: PaymentsTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      if (filters.month && filters.month !== 'all') {
        const paymentMonth = payment.date.split('-')[1];
        if (paymentMonth !== filters.month) return false;
      }
      
      if (filters.category && filters.category !== 'all') {
        if (payment.category !== filters.category) return false;
      }
      
      if (filters.minAmount) {
        if (payment.amount < parseFloat(filters.minAmount)) return false;
      }
      
      if (filters.maxAmount) {
        if (payment.amount > parseFloat(filters.maxAmount)) return false;
      }
      
      return true;
    });
  }, [payments, filters]);

  const totalPages = Math.ceil(filteredPayments.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedPayments = filteredPayments.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Description
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Category
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Method
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paginatedPayments.map((payment, index) => {
                const MethodIcon = methodIcons[payment.paymentMethod] || CreditCard;
                
                return (
                  <tr 
                    key={payment.id} 
                    className="hover:bg-secondary/20 transition-colors animate-fade-in"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <td className="px-4 py-3.5 text-sm text-muted-foreground whitespace-nowrap">
                      {formatDate(payment.date)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-medium text-foreground">{payment.description}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge 
                        variant="secondary" 
                        className="font-normal"
                        style={{ 
                          backgroundColor: `${categoryColors[payment.category]}15`,
                          color: categoryColors[payment.category],
                          borderColor: `${categoryColors[payment.category]}30`,
                        }}
                      >
                        {payment.category}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MethodIcon className="h-4 w-4" />
                        <span>{payment.paymentMethod}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span className="text-sm font-semibold text-foreground">
                        ₹{payment.amount.toLocaleString()}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredPayments.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">No payments found matching your filters.</p>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2">
          <p className="text-sm text-muted-foreground">
            Showing {startIndex + 1} to {Math.min(startIndex + ITEMS_PER_PAGE, filteredPayments.length)} of {filteredPayments.length} payments
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
