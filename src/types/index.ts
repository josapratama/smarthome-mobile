// User types
export interface User {
  id: number;
  username: string;
  name?: string;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: string;
}

// Auth types
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  data: {
    accessToken: string;
    refreshToken: string;
    sessionId: number;
    user: User;
  };
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

// Device types
export type DeviceType =
  | "LIGHT"
  | "SWITCH"
  | "SENSOR"
  | "THERMOSTAT"
  | "CAMERA"
  | "LOCK"
  | "OTHER";
export type DeviceStatus = "ONLINE" | "OFFLINE" | "ERROR";

export interface Device {
  id: number;
  name: string;
  deviceType: DeviceType;
  status: DeviceStatus;
  homeId: number;
  roomId: number | null;
  lastSeenAt: string;
  metadata?: Record<string, any>;
}

export interface DeviceState {
  deviceId: number;
  state: Record<string, any>;
  recordedAt: string;
}

// Home types
export interface Home {
  id: number;
  name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  ownerUserId: number;
  createdAt: string;
}

export interface Room {
  id: number;
  homeId: number;
  name: string;
  description: string | null;
}

// Preferences types
export interface UserPreferences {
  theme: "light" | "dark" | "system";
  language: "en" | "id" | "es";
  notifications: {
    email: boolean;
    push: boolean;
    sound: boolean;
  };
  timezone: string;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  message?: string;
}

// Navigation types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Login: undefined;
  Register: undefined;
  Home: undefined;
  Rooms: undefined;
  Scenes: undefined;
  Automations: undefined;
  Profile: undefined;
  Devices: undefined;
  DeviceDetail: { deviceId: number };
  Notifications: undefined;
  Settings: undefined;
};
