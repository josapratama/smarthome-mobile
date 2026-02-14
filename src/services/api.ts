import axios, { AxiosInstance, AxiosError } from "axios";
import { storage } from "./storage";
import { API_BASE_URL, API_PREFIX } from "@env";

console.log("🌐 API Configuration:", { API_BASE_URL, API_PREFIX });

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_BASE_URL}${API_PREFIX}`,
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      async (config) => {
        const token = storage.getString("access_token");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expired, try refresh
          const refreshToken = storage.getString("refresh_token");
          if (refreshToken) {
            try {
              const sessionId = storage.getNumber("session_id");
              const response = await this.refreshToken(
                sessionId!,
                refreshToken,
              );

              storage.set("access_token", response.data.accessToken);
              storage.set("refresh_token", response.data.refreshToken);

              // Retry original request
              if (error.config) {
                error.config.headers.Authorization = `Bearer ${response.data.accessToken}`;
                return this.client.request(error.config);
              }
            } catch (refreshError) {
              // Refresh failed, logout
              storage.delete("access_token");
              storage.delete("refresh_token");
              storage.delete("session_id");
              storage.delete("user");
            }
          }
        }
        return Promise.reject(error);
      },
    );
  }

  // Auth endpoints
  async login(username: string, password: string) {
    const response = await this.client.post("/login", { username, password });
    return response.data;
  }

  async refreshToken(sessionId: number, refreshToken: string) {
    const response = await this.client.post("/refresh", {
      sessionId,
      refreshToken,
    });
    return response.data;
  }

  async logout(sessionId: number) {
    const response = await this.client.post("/logout", { sessionId });
    return response.data;
  }

  // User endpoints
  async getMe() {
    const response = await this.client.get("/me");
    return response.data;
  }

  // Devices endpoints
  async getDevices(homeId?: number) {
    const response = await this.client.get("/devices", {
      params: homeId ? { homeId } : undefined,
    });
    return response.data;
  }

  async getDevice(deviceId: number) {
    const response = await this.client.get(`/devices/${deviceId}`);
    return response.data;
  }

  async getDeviceState(deviceId: number) {
    const response = await this.client.get(`/devices/${deviceId}/state`);
    return response.data;
  }

  async sendCommand(
    deviceId: number,
    command: string,
    params?: Record<string, any>,
  ) {
    const response = await this.client.post(`/devices/${deviceId}/commands`, {
      command,
      params,
    });
    return response.data;
  }

  // Homes endpoints
  async getHomes() {
    const response = await this.client.get("/homes");
    return response.data;
  }

  async getHome(homeId: number) {
    const response = await this.client.get(`/homes/${homeId}`);
    return response.data;
  }

  // Preferences endpoints
  async getPreferences() {
    const response = await this.client.get("/preferences");
    return response.data;
  }

  async updatePreferences(preferences: Partial<any>) {
    const response = await this.client.patch("/preferences", preferences);
    return response.data;
  }

  // Generic HTTP methods for other services
  get(url: string, config?: any) {
    return this.client.get(url, config);
  }

  post(url: string, data?: any, config?: any) {
    return this.client.post(url, data, config);
  }

  put(url: string, data?: any, config?: any) {
    return this.client.put(url, data, config);
  }

  patch(url: string, data?: any, config?: any) {
    return this.client.patch(url, data, config);
  }

  delete(url: string, config?: any) {
    return this.client.delete(url, config);
  }
}

export const api = new ApiService();
