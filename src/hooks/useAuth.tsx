import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  joinedDate: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (name: string, password: string) => Promise<{ success: boolean; message: string }>;
  register: (name: string, password: string) => Promise<{ success: boolean; message: string }>;
  signOut: () => void;
  getNumericUserId: () => number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Demo users for testing
const DEMO_USERS: Record<string, { password: string; user: User }> = {
  'admin': {
    password: 'admin123',
    user: {
      id: '1',
      name: 'Admin User',
      email: 'admin@expensewhisperer.com',
      joinedDate: '2024-01-01',
    }
  },
  'alex': {
    password: 'alex123',
    user: {
      id: '2',
      name: 'Alex Johnson',
      email: 'alex.johnson@example.com',
      joinedDate: '2024-01-15',
    }
  },
  'demo': {
    password: 'demo',
    user: {
      id: '3',
      name: 'Demo User',
      email: 'demo@expensewhisperer.com',
      joinedDate: new Date().toISOString().split('T')[0],
    }
  }
};

// Helper function to get a consistent numeric ID for a user
// This maps UUIDs and string IDs to numeric IDs for the database
const getOrCreateNumericId = (userId: string): number => {
  if (!userId) return 1;
  
  // Check if we already have a mapping for this user
  const idMappings = JSON.parse(localStorage.getItem('user_id_mappings') || '{}');
  
  if (idMappings[userId]) {
    return idMappings[userId];
  }
  
  // Generate a new numeric ID (start from 100 to avoid conflicts with demo users 1, 2, 3)
  const existingIds = Object.values(idMappings) as number[];
  let newId = Math.max(100, ...existingIds) + 1;
  
  // Store the mapping
  idMappings[userId] = newId;
  localStorage.setItem('user_id_mappings', JSON.stringify(idMappings));
  
  return newId;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Sync with Supabase auth state
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          // User is authenticated via Supabase
          const userData: User = {
            id: session.user.id,
            name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
            email: session.user.email || '',
            joinedDate: new Date().toISOString().split('T')[0],
          };
          setUser(userData);
        } else {
          // Check for localStorage fallback for demo users
          const storedUser = localStorage.getItem('expense_user');
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          } else {
            setUser(null);
          }
        }
        setLoading(false);
      }
    );

    // Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const userData: User = {
          id: session.user.id,
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
          email: session.user.email || '',
          joinedDate: new Date().toISOString().split('T')[0],
        };
        setUser(userData);
      } else {
        const storedUser = localStorage.getItem('expense_user');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (name: string, password: string): Promise<{ success: boolean; message: string }> => {
    const normalizedInput = name.toLowerCase().trim();
    
    // Check demo users first by username
    const demoKey = Object.keys(DEMO_USERS).find(k => k.toLowerCase() === normalizedInput);
    
    if (demoKey && DEMO_USERS[demoKey].password === password) {
      const userData = DEMO_USERS[demoKey].user;
      setUser(userData);
      localStorage.setItem('expense_user', JSON.stringify(userData));
      return { success: true, message: 'Login successful!' };
    }

    // Also check by email for demo users
    const demoEmailKey = Object.keys(DEMO_USERS).find(k => DEMO_USERS[k].user.email.toLowerCase() === normalizedInput);
    
    if (demoEmailKey && DEMO_USERS[demoEmailKey].password === password) {
      const userData = DEMO_USERS[demoEmailKey].user;
      setUser(userData);
      localStorage.setItem('expense_user', JSON.stringify(userData));
      return { success: true, message: 'Login successful!' };
    }

    // Check registered users in localStorage
    const registeredUsers = JSON.parse(localStorage.getItem('registered_users') || '{}');
    const userKey = Object.keys(registeredUsers).find(k => k.toLowerCase() === normalizedInput);
    
    if (userKey && registeredUsers[userKey].password === password) {
      setUser(registeredUsers[userKey].user);
      localStorage.setItem('expense_user', JSON.stringify(registeredUsers[userKey].user));
      return { success: true, message: 'Login successful!' };
    }

    return { success: false, message: 'Invalid name or password' };
  };

  const register = async (name: string, password: string): Promise<{ success: boolean; message: string }> => {
    const normalizedName = name.trim();
    
    // Check if user exists in demo users
    const demoKey = Object.keys(DEMO_USERS).find(k => k.toLowerCase() === normalizedName.toLowerCase());
    if (demoKey) {
      return { success: false, message: 'Username already exists' };
    }
    
    // Check if user exists in registered users
    const registeredUsers = JSON.parse(localStorage.getItem('registered_users') || '{}');
    const existingKey = Object.keys(registeredUsers).find(k => k.toLowerCase() === normalizedName.toLowerCase());
    
    if (existingKey) {
      return { success: false, message: 'Username already exists' };
    }

    // Create new user
    const newUser: User = {
      id: Date.now().toString(),
      name: normalizedName,
      email: `${normalizedName.toLowerCase()}@example.com`,
      joinedDate: new Date().toISOString().split('T')[0],
    };

    registeredUsers[normalizedName] = { password, user: newUser };
    localStorage.setItem('registered_users', JSON.stringify(registeredUsers));
    
    setUser(newUser);
    localStorage.setItem('expense_user', JSON.stringify(newUser));
    return { success: true, message: 'Registration successful!' };
  };

  const signOut = () => {
    // Sign out from Supabase if logged in there
    supabase.auth.signOut().catch(() => {
      // Ignore errors - user might not be logged in via Supabase
    });
    setUser(null);
    localStorage.removeItem('expense_user');
  };

  // Get a numeric user ID for database operations
  const getNumericUserId = (): number => {
    if (!user) return 0;
    // For demo users (ids 1, 2, 3), use the id directly
    if (['1', '2', '3'].includes(user.id)) {
      return parseInt(user.id, 10);
    }
    // For other users, get or create a mapping
    return getOrCreateNumericId(user.id);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, signOut, getNumericUserId }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

