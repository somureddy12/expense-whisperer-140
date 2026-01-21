import { useState, useEffect } from 'react';
import { PaymentForm } from './PaymentForm';
import { PaymentFilters } from './PaymentFilters';
import { PaymentsTable } from './PaymentsTable';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { expenseApi, convertToPayment } from '@/services/expenseService';
import { Payment } from '@/data/mockData';

export function Payments() {
  const { user, getNumericUserId } = useAuth();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({
    month: '',
    category: '',
    minAmount: '',
    maxAmount: '',
  });

  // Fetch payments from API
  const { data: payments = [], isLoading, error } = useQuery({
    queryKey: ['payments', user?.id],
    queryFn: () => expenseApi.getExpensesByUserId(getNumericUserId()),
    enabled: !!user?.id,
  });

  // Add payment mutation
  const addPaymentMutation = useMutation({
    mutationFn: (payment: Partial<Payment>) => expenseApi.addExpense(payment, getNumericUserId()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['totalSpending', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['monthlySpending', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['dailySpending', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['categorySpending', user?.id] });
    },
  });

  const handleAddPayment = (payment: Payment) => {
    addPaymentMutation.mutate(payment);
  };

  const handleResetFilters = () => {
    setFilters({
      month: '',
      category: '',
      minAmount: '',
      maxAmount: '',
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">Payments</h2>
            <p className="text-muted-foreground">Manage and track your payment history</p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-12 bg-muted rounded-lg animate-pulse" />
          <div className="h-96 bg-muted rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">Payments</h2>
            <p className="text-muted-foreground">Manage and track your payment history</p>
          </div>
        </div>
        <div className="p-4 bg-destructive/10 border border-destructive rounded-lg text-destructive">
          Error loading payments. Please try again later.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">Payments</h2>
          <p className="text-muted-foreground">Manage and track your payment history</p>
        </div>
        <PaymentForm onAddPayment={handleAddPayment} isLoading={addPaymentMutation.isPending} />
      </div>

      <PaymentFilters 
        filters={filters} 
        onFilterChange={setFilters} 
        onReset={handleResetFilters}
      />

      <PaymentsTable payments={payments} filters={filters} />
    </div>
  );
}
