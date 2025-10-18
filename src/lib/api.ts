import axios from "axios";

/**
 * API Client Configuration
 * Pre-configured axios instance with token authentication
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9091";
const LEADERBOARD_TOKEN = process.env.NEXT_PUBLIC_LEADERBOARD_TOKEN || "";

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to all requests
apiClient.interceptors.request.use((config) => {
  if (LEADERBOARD_TOKEN) {
    // Add token as query parameter
    config.params = {
      ...config.params,
      token: LEADERBOARD_TOKEN,
    };
  }
  return config;
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  },
);
