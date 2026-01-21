import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Wallet, Mail, Lock, User } from 'lucide-react';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('demo@expense.com');
  const [password, setPassword] = useState('demo123');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login, register } = useAuth();
  const hasNavigated = useRef(false);

  useEffect(() => {
    // Use a ref to prevent multiple navigation attempts
    if (hasNavigated.current) return;

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        // Only navigate if we have a session and haven't navigated yet
        if (session && !hasNavigated.current) {
          hasNavigated.current = true;
          navigate('/', { replace: true });
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session && !hasNavigated.current) {
        hasNavigated.current = true;
        navigate('/', { replace: true });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // First try local demo user login (for admin, alex, demo users)
        const demoUserLogin = await login(email.split('@')[0], password);
        
        if (demoUserLogin.success) {
          toast({ title: 'Welcome back!', description: demoUserLogin.message });
          navigate('/', { replace: true });
          return;
        }
        
        // If demo login failed, try Supabase authentication
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        
        if (error) {
          // If Supabase also fails, show the demo user error message
          if (error.message.includes('Invalid') || error.message.includes('credentials')) {
            toast({
              title: 'Login Failed',
              description: 'Invalid email or password. Try demo@expense.com / demo123',
              variant: 'destructive'
            });
            return;
          }
          throw error;
        }
        
        toast({ title: 'Welcome back!', description: 'Successfully logged in.' });
        navigate('/', { replace: true });
      } else {
        // Try local registration first
        const registerResult = await register(name, password);
        
        if (registerResult.success) {
          toast({ title: 'Account created!', description: registerResult.message });
          navigate('/', { replace: true });
          return;
        }
        
        // If local registration failed (user exists), try Supabase
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
            data: { name }
          }
        });
        
        if (error) {
          if (error.message.includes('already')) {
            toast({
              title: 'Registration Failed',
              description: 'An account with this email already exists.',
              variant: 'destructive'
            });
            return;
          }
          throw error;
        }
        
        toast({ title: 'Account created!', description: 'You can now log in.' });
        setIsLogin(true);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-primary/20">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            <Wallet className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Expense Tracker</CardTitle>
          <CardDescription>
            {isLogin ? 'Sign in to manage your expenses' : 'Create an account to get started'}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10"
                    required={!isLogin}
                  />
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="demo@expense.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-primary hover:underline"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>

          {isLogin && (
            <div className="mt-4 p-3 bg-muted rounded-lg text-sm text-muted-foreground">
              <p className="font-medium mb-1">Demo Credentials:</p>
              <p>Email: demo@expense.com</p>
              <p>Password: demo123</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
