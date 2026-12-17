import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { createPasswordRecord, verifyPassword, type PasswordRecord } from '@/utils/password';
import {
  isStrongPassword,
  isValidEmail,
  isValidIndianPhone,
  isValidName,
  normalizeEmail,
  normalizeIndianPhone,
} from '@/utils/validation';

export type Address = {
  id: string;
  label: string;
  full: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses: Address[];
};

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string, phone: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  addAddress: (address: Omit<Address, 'id'>) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

const USERS_KEY = 'eat_easy_users';
const SESSION_KEY = 'eat_easy_session';
const SECURE_SESSION_KEY = 'eat_easy_secure_session';

type StoredUser = User & PasswordRecord & { password?: string };

function publicUser(stored: StoredUser): User {
  const { password: _legacyPassword, passwordHash: _hash, passwordSalt: _salt, ...safeUser } = stored;
  return {
    ...safeUser,
    addresses: Array.isArray(safeUser.addresses) ? safeUser.addresses : [],
  };
}

async function readUsers(): Promise<StoredUser[]> {
  const raw = await AsyncStorage.getItem(USERS_KEY);
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is StoredUser => {
      if (!value || typeof value !== 'object') return false;
      const candidate = value as Partial<StoredUser>;
      return typeof candidate.id === 'string'
        && typeof candidate.email === 'string'
        && typeof candidate.phone === 'string';
    });
  } catch {
    return [];
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSession();
  }, []);

  async function loadSession() {
    try {
      const users = await readUsers();
      let usersChanged = false;

      // Migrate accounts created by the earlier local-only version. The plaintext
      // value is removed immediately after it is converted to a salted hash.
      for (const stored of users) {
        if (stored.password && (!stored.passwordHash || !stored.passwordSalt)) {
          const passwordRecord = await createPasswordRecord(stored.password);
          stored.passwordHash = passwordRecord.passwordHash;
          stored.passwordSalt = passwordRecord.passwordSalt;
          delete stored.password;
          usersChanged = true;
        }
      }
      if (usersChanged) await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

      let sessionId = await SecureStore.getItemAsync(SECURE_SESSION_KEY);
      if (!sessionId) {
        // Migrate the old non-secure session key once, then remove it.
        sessionId = await AsyncStorage.getItem(SESSION_KEY);
        if (sessionId) {
          await SecureStore.setItemAsync(SECURE_SESSION_KEY, sessionId);
          await AsyncStorage.removeItem(SESSION_KEY);
        }
      }
      if (sessionId) {
        const found = users.find(u => u.id === sessionId);
        if (found) setUser(publicUser(found));
      }
    } catch {}
    setIsLoading(false);
  }

  async function login(email: string, password: string) {
    try {
      const normalizedEmail = normalizeEmail(email);
      if (!isValidEmail(normalizedEmail) || !password) {
        return { success: false, error: 'Invalid email or password' };
      }

      const users = await readUsers();
      const found = users.find(u => normalizeEmail(u.email) === normalizedEmail);
      if (!found) return { success: false, error: 'Invalid email or password' };

      let validPassword = false;
      if (found.passwordHash && found.passwordSalt) {
        validPassword = verifyPassword(password, found);
      } else if (found.password) {
        // One-time compatibility path for accounts not seen during startup.
        validPassword = found.password === password;
        if (validPassword) {
          const passwordRecord = await createPasswordRecord(password);
          found.passwordHash = passwordRecord.passwordHash;
          found.passwordSalt = passwordRecord.passwordSalt;
          delete found.password;
          await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
        }
      }
      if (!validPassword) return { success: false, error: 'Invalid email or password' };

      const userData = publicUser(found);
      setUser(userData);
      await SecureStore.setItemAsync(SECURE_SESSION_KEY, found.id);
      return { success: true };
    } catch {
      return { success: false, error: 'Something went wrong' };
    }
  }

  async function register(name: string, email: string, password: string, phone: string) {
    try {
      const normalizedName = name.trim();
      const normalizedEmail = normalizeEmail(email);
      const normalizedPhone = normalizeIndianPhone(phone);
      if (!isValidName(normalizedName)) return { success: false, error: 'Please enter a valid name' };
      if (!isValidEmail(normalizedEmail)) return { success: false, error: 'Please enter a valid email address' };
      if (!isValidIndianPhone(normalizedPhone)) return { success: false, error: 'Enter a valid 10-digit Indian mobile number' };
      if (!isStrongPassword(password)) {
        return { success: false, error: 'Password must be 8–128 characters with uppercase, lowercase, and a number' };
      }

      const users = await readUsers();
      if (users.find(u => normalizeEmail(u.email) === normalizedEmail)) {
        return { success: false, error: 'Email already registered' };
      }
      if (users.find(u => normalizeIndianPhone(u.phone) === normalizedPhone)) {
        return { success: false, error: 'Mobile number already registered' };
      }
      const passwordRecord = await createPasswordRecord(password);
      const newUser: StoredUser = {
        id: `u_${Date.now()}`,
        name: normalizedName,
        email: normalizedEmail,
        phone: normalizedPhone,
        addresses: [],
        ...passwordRecord,
      };
      users.push(newUser);
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
      const userData = publicUser(newUser);
      setUser(userData);
      await SecureStore.setItemAsync(SECURE_SESSION_KEY, newUser.id);
      return { success: true };
    } catch {
      return { success: false, error: 'Something went wrong' };
    }
  }

  async function logout() {
    setUser(null);
    await SecureStore.deleteItemAsync(SECURE_SESSION_KEY);
    await AsyncStorage.removeItem(SESSION_KEY);
  }

  async function updateUser(updates: Partial<User>) {
    if (!user) return;
    const safeUpdates: Partial<User> = {};
    if (updates.name !== undefined) {
      if (!isValidName(updates.name)) return;
      safeUpdates.name = updates.name.trim();
    }
    if (updates.phone !== undefined) {
      const phone = normalizeIndianPhone(updates.phone);
      if (!isValidIndianPhone(phone)) return;
      safeUpdates.phone = phone;
    }
    if (updates.addresses !== undefined) safeUpdates.addresses = updates.addresses;

    const updated = { ...user, ...safeUpdates };
    setUser(updated);
    const users = await readUsers();
    const idx = users.findIndex(u => u.id === user.id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...safeUpdates };
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  }

  async function addAddress(address: Omit<Address, 'id'>) {
    if (!user) return;
    const newAddr: Address = { ...address, id: `addr_${Date.now()}` };
    const updated = { ...user, addresses: [...user.addresses, newAddr] };
    await updateUser(updated);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateUser, addAddress }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
