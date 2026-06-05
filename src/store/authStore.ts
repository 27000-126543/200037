import { create } from 'zustand';
import type { User, UserRole } from '@/types';
import { api, type ApiUser } from '@/api';

function mapApiUser(u: ApiUser): User {
  return {
    id: u.id,
    role: u.role as UserRole,
    username: u.username,
    name: u.name,
    phone: u.phone,
    email: u.email || undefined,
    createdAt: u.created_at,
  };
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  selectedRole: UserRole | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  setSelectedRole: (role: UserRole | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  selectedRole: null,
  loading: false,

  login: async (username: string, password: string) => {
    set({ loading: true });
    try {
      const apiUser = await api.auth.login(username, password);
      const user = mapApiUser(apiUser);
      set({ user, isAuthenticated: true, loading: false });
      return true;
    } catch {
      set({ loading: false });
      return false;
    }
  },

  logout: () => {
    set({ user: null, isAuthenticated: false, selectedRole: null });
  },

  setSelectedRole: (role) => {
    set({ selectedRole: role });
  },
}));