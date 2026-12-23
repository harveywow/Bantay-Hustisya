import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

type User = {
  id: string;
  name: string;
  email: string;
  role: 'citizen' | 'legal-aid' | 'barangay-official' | 'admin';
} | null;

type AuthContextType = {
  user: User;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  // Resolves to false when the account must be confirmed by email before logging in.
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Demo accounts for fallback
const demoAccounts = [
  {
    email: 'citizen@demo.com',
    password: 'password123',
    userData: {
      id: 'demo-citizen-001',
      name: 'Joseph Dela Cruz',
      email: 'citizen@demo.com',
      role: 'citizen' as const
    }
  },
  {
    email: 'official@demo.com',
    password: 'password123',
    userData: {
      id: 'demo-official-001',
      name: 'Maria Santos',
      email: 'official@demo.com',
      role: 'barangay-official' as const
    }
  },
  {
    email: 'admin@demo.com',
    password: 'password123',
    userData: {
      id: 'demo-admin-001',
      name: 'Admin User',
      email: 'admin@demo.com',
      role: 'admin' as const
    }
  }
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      // Check for existing session in localStorage first
      const savedUser = localStorage.getItem('bantay-hustisya-user');
      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          setUser(parsedUser);
        } catch (error) {
          console.error('Error parsing saved user:', error);
          localStorage.removeItem('bantay-hustisya-user');
        }
      }

      // If Supabase is available, check for session
      const client = supabase;
      if (client) {
        try {
          const { data: { session } } = await client.auth.getSession();
          if (session?.user) {
            // Get user profile from database
            const { data: profile } = await client
              .from('users')
              .select('*')
              .eq('id', session.user.id)
              .single();

            if (profile) {
              const userData = {
                id: profile.id,
                email: profile.email,
                name: profile.name,
                role: profile.role,
              };
              setUser(userData);
              localStorage.setItem('bantay-hustisya-user', JSON.stringify(userData));
            }
          }

          // Listen for auth changes
          client.auth.onAuthStateChange(async (_event, session) => {
            if (session?.user) {
              const { data: profile } = await client
                .from('users')
                .select('*')
                .eq('id', session.user.id)
                .single();

              if (profile) {
                const userData = {
                  id: profile.id,
                  email: profile.email,
                  name: profile.name,
                  role: profile.role,
                };
                setUser(userData);
                localStorage.setItem('bantay-hustisya-user', JSON.stringify(userData));
              }
            } else {
              // Demo accounts never have a Supabase session, so keep them signed in.
              setUser(prev => {
                if (prev?.id.startsWith('demo-')) return prev;
                localStorage.removeItem('bantay-hustisya-user');
                return null;
              });
            }
          });
        } catch (error) {
          console.warn('Supabase auth initialization failed:', error);
        }
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    
    try {
      // First try demo account authentication
      const demoAccount = demoAccounts.find(acc => acc.email === email && acc.password === password);
      
      if (demoAccount) {
        // For demo accounts, try to authenticate with Supabase if available
        if (supabase) {
          try {
            // Try to sign in with Supabase
            const { data, error } = await supabase.auth.signInWithPassword({
              email,
              password,
            });

            if (!error && data.user) {
              // Get user profile from database
              const { data: profile } = await supabase
                .from('users')
                .select('*')
                .eq('email', email)
                .single();

              if (profile) {
                const userData = {
                  id: profile.id,
                  email: profile.email,
                  name: profile.name,
                  role: profile.role,
                };
                setUser(userData);
                localStorage.setItem('bantay-hustisya-user', JSON.stringify(userData));
                toast.success('Welcome back!');
                return;
              }
            }
          } catch (supabaseError) {
            console.log('Supabase auth failed, using demo mode:', supabaseError);
          }
        }

        // Fall back to demo mode
        setUser(demoAccount.userData);
        localStorage.setItem('bantay-hustisya-user', JSON.stringify(demoAccount.userData));
        toast.success('Welcome back! (Demo mode)');
        return;
      }

      // If not a demo account and Supabase is available, try regular auth
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        if (data.user) {
          const { data: profile } = await supabase
            .from('users')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profile) {
            const userData = {
              id: profile.id,
              email: profile.email,
              name: profile.name,
              role: profile.role,
            };
            setUser(userData);
            localStorage.setItem('bantay-hustisya-user', JSON.stringify(userData));
            toast.success('Welcome back!');
            return;
          }
        }
      }

      throw new Error('Invalid email or password');
      
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Invalid email or password. Try demo accounts: citizen@demo.com / password123');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setIsLoading(true);
    
    try {
      if (supabase) {
        // Try Supabase registration
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              role: 'citizen',
            },
          },
        });

        if (error) throw error;

        if (data.user && !data.session) {
          toast.success('Check your email to confirm your account, then log in.');
          return false;
        }

        if (data.user) {
          // The database normally creates the profile itself on sign-up
          const { error: profileError } = await supabase
            .from('users')
            .upsert({
              id: data.user.id,
              email: data.user.email!,
              name,
              role: 'citizen'
            }, { onConflict: 'id', ignoreDuplicates: true });

          if (profileError) {
            console.warn('Profile creation failed:', profileError);
          }

          const userData = {
            id: data.user.id,
            email: data.user.email!,
            name,
            role: 'citizen' as const,
          };

          setUser(userData);
          localStorage.setItem('bantay-hustisya-user', JSON.stringify(userData));
          toast.success('Registration successful!');
          return true;
        }
      }

      // Fall back to demo mode registration
      const newUser = {
        id: `demo-${Date.now()}`,
        name,
        email,
        role: 'citizen' as const,
      };

      setUser(newUser);
      localStorage.setItem('bantay-hustisya-user', JSON.stringify(newUser));
      toast.success('Registration successful! (Demo mode)');
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Registration failed. Please try again.');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      // Try Supabase logout if available
      if (supabase) {
        try {
          await supabase.auth.signOut();
        } catch (error) {
          console.warn('Supabase logout failed:', error);
        }
      }

      // Clear local state and storage
      setUser(null);
      localStorage.removeItem('bantay-hustisya-user');
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error('Error logging out');
      console.error('Logout error:', error);
    }
  };

  const value = {
    user,
    isLoading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};