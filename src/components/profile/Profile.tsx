import { Calendar, Mail, User, Shield, Bell, CreditCard, Download, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { mockPayments, getTotalSpending, getCategorySpending, Payment } from '@/data/mockData';
import { useAuth } from '@/hooks/useAuth';
import { expenseApi, getTotalSpendingFromAPI, getCategorySpendingFromAPI, exportToCSV, exportToPDF } from '@/services/expenseService';
import { useState, useEffect } from 'react';

export function Profile() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [reports, setReports] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);
  const [expenses, setExpenses] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<'csv' | 'pdf' | null>(null);

  // Fetch real expense data from API
  useEffect(() => {
    const fetchExpenses = async () => {
      if (!user) {
        setExpenses(mockPayments);
        setLoading(false);
        return;
      }

      try {
        const userId = parseInt(user.id) || 1;
        const data = await expenseApi.getExpensesByUserId(userId);
        setExpenses(data.length > 0 ? data : mockPayments);
      } catch (error) {
        console.error('Error fetching expenses:', error);
        setExpenses(mockPayments);
      } finally {
        setLoading(false);
      }
    };

    fetchExpenses();
  }, [user]);

  const totalSpending = expenses.length > 0 ? getTotalSpending(expenses) : 0;
  const categorySpending = expenses.length > 0 ? getCategorySpending(expenses) : [];
  const topCategory = categorySpending[0];
  const transactionCount = expenses.length;

  const userInitials = user?.name ? user.name.split(' ').map(n => n[0]).join('') : 'U';
  const userEmail = user?.email || 'user@example.com';
  const joinedDate = user?.joinedDate || new Date().toISOString().split('T')[0];

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleExportCSV = async () => {
    setExporting('csv');
    try {
      // Fetch latest data before export
      let dataToExport = expenses;
      if (user) {
        try {
          const userId = parseInt(user.id) || 1;
          const data = await expenseApi.getExpensesByUserId(userId);
          dataToExport = data.length > 0 ? data : expenses;
        } catch (error) {
          console.error('Error fetching expenses for export:', error);
        }
      }
      exportToCSV(dataToExport, `expenses_${new Date().toISOString().split('T')[0]}.csv`);
    } finally {
      setExporting(null);
    }
  };

  const handleExportPDF = async () => {
    setExporting('pdf');
    try {
      // Fetch latest data before export
      let dataToExport = expenses;
      if (user) {
        try {
          const userId = parseInt(user.id) || 1;
          const data = await expenseApi.getExpensesByUserId(userId);
          dataToExport = data.length > 0 ? data : expenses;
        } catch (error) {
          console.error('Error fetching expenses for export:', error);
        }
      }
      await exportToPDF(dataToExport, user?.name || 'User', `expense_report_${new Date().toISOString().split('T')[0]}.pdf`);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Card className="overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-accent/20 via-primary/10 to-accent/5" />
        <CardContent className="relative pt-0">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end -mt-12">
            <Avatar className="h-24 w-24 border-4 border-card shadow-lg">
              <AvatarFallback className="bg-accent text-accent-foreground text-2xl font-bold">
                {userInitials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 pb-2">
              <h2 className="font-display text-2xl font-bold text-foreground">{user?.name || 'Guest User'}</h2>
              <p className="text-muted-foreground">{userEmail}</p>
            </div>
            <Button variant="outline" className="sm:mb-2">
              Edit Profile
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Spent</CardDescription>
            <CardTitle className="font-display text-2xl">₹{totalSpending.toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Transactions</CardDescription>
            <CardTitle className="font-display text-2xl">{transactionCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Top Category</CardDescription>
            <CardTitle className="font-display text-2xl">{topCategory?.category || 'N/A'}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display">
              <User className="h-5 w-5 text-accent" />
              Account Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="text-foreground">{userEmail}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Member Since</p>
                <p className="text-foreground">{formatDate(joinedDate)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Account Status</p>
                <p className="text-success font-medium">{user ? 'Active' : 'Guest'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display">
              <Bell className="h-5 w-5 text-accent" />
              Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-foreground">Email Notifications</p>
                  <p className="text-sm text-muted-foreground">Receive spending alerts</p>
                </div>
              </div>
              <Switch checked={notifications} onCheckedChange={setNotifications} />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-foreground">Monthly Reports</p>
                  <p className="text-sm text-muted-foreground">Auto-generate reports</p>
                </div>
              </div>
              <Switch checked={reports} onCheckedChange={setReports} />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-foreground">Two-Factor Auth</p>
                  <p className="text-sm text-muted-foreground">Extra security layer</p>
                </div>
              </div>
              <Switch checked={twoFactor} onCheckedChange={setTwoFactor} />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-display">
            <Download className="h-5 w-5 text-accent" />
            Export Data
          </CardTitle>
          <CardDescription>Download your payment history for your records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button 
              variant="outline" 
              className="gap-2" 
              onClick={handleExportCSV}
              disabled={exporting !== null}
            >
              {exporting === 'csv' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Export as CSV
            </Button>
            <Button 
              variant="outline" 
              className="gap-2" 
              onClick={handleExportPDF}
              disabled={exporting !== null}
            >
              {exporting === 'pdf' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Export as PDF
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

