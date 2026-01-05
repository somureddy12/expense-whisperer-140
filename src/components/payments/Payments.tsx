import { useState } from 'react';
import { PaymentForm } from './PaymentForm';
import { PaymentFilters } from './PaymentFilters';
import { PaymentsTable } from './PaymentsTable';
import { mockPayments, Payment } from '@/data/mockData';

export function Payments() {
  const [payments, setPayments] = useState<Payment[]>(mockPayments);
  const [filters, setFilters] = useState({
    month: '',
    category: '',
    minAmount: '',
    maxAmount: '',
  });

  const handleAddPayment = (payment: Payment) => {
    setPayments([payment, ...payments]);
  };

  const handleResetFilters = () => {
    setFilters({
      month: '',
      category: '',
      minAmount: '',
      maxAmount: '',
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">Payments</h2>
          <p className="text-muted-foreground">Manage and track your payment history</p>
        </div>
        <PaymentForm onAddPayment={handleAddPayment} />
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
