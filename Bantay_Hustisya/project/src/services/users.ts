import type { Database } from '../lib/supabase';

type User = Database['public']['Tables']['users']['Row'];

// Mock data store
const users: User[] = [];

export const usersService = {
  getCurrentUser: async (): Promise<User | null> => {
    return users[0] || null;
  },
  
  getUserById: async (userId: string): Promise<User | null> => {
    return users.find(u => u.id === userId) || null;
  },
  
  updateUser: async (userId: string, updates: Partial<User>): Promise<User> => {
    const index = users.findIndex(u => u.id === userId);
    if (index === -1) throw new Error('User not found');
    
    users[index] = { ...users[index], ...updates };
    return users[index];
  },
  
  listUsers: async (): Promise<User[]> => {
    return users;
  }
};