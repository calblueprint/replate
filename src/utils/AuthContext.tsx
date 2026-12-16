import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';
import {
  driverAPI,
  DriverLoginData,
  DriverResponse,
  DriverSignupData,
} from '~/api/config';

const DriverResponseSchema = z.object({
  id: z.number(),
  email: z.string().trim(),
  first_name: z.string().trim(),
  last_name: z.string().trim(),
  phone: z
    .string()
    .trim()
    .nullish()
    .transform(v => v ?? undefined),
});

// Simple AuthContext with persistence
interface AuthContextType {
  driver: DriverResponse | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (
    credentials: DriverLoginData,
    staySignedIn?: boolean,
  ) => Promise<void>;
  signup: (driverData: DriverSignupData) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [driver, setDriver] = useState<DriverResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isAuthenticated = !!driver;

  // Load stored driver data on app start
  useEffect(() => {
    const loadStoredDriver = async () => {
      try {
        const storedDriver = await AsyncStorage.getItem('driver');

        if (storedDriver) {
          const parsed = DriverResponseSchema.safeParse(
            JSON.parse(storedDriver),
          );
          if (parsed.success) {
            setDriver(parsed.data);
          }
        }
      } catch {
        // Failed to load stored driver, user will need to login again
        setDriver(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadStoredDriver();
  }, []);

  const login = async (credentials: DriverLoginData, staySignedIn = false) => {
    const driverData = await driverAPI.login(credentials);
    setDriver(driverData);

    if (staySignedIn) {
      await AsyncStorage.setItem('driver', JSON.stringify(driverData));
    }
  };

  const signup = async (driverData: DriverSignupData) => {
    const newDriver = await driverAPI.signup(driverData);
    setDriver(newDriver);
    // Always persist after signup so cold starts can detect incomplete onboarding
    await AsyncStorage.setItem('driver', JSON.stringify(newDriver));
  };

  const logout = async () => {
    try {
      await driverAPI.logout();
    } catch {
      // Clear local session even if the server logout call fails
    } finally {
      setDriver(null);
      await AsyncStorage.removeItem('driver');
    }
  };

  return (
    <AuthContext.Provider
      value={{ driver, isAuthenticated, isLoading, login, signup, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
