import axios, { AxiosError } from "axios";

import { getSession } from "../../features/auth/services/authStorage";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",

  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  async (config: any) => {
    try {
      let token: string | null = null;

      // First try the application's session storage.
      try {
        const session = await getSession();

        if (session?.token) {
          token = session.token;
        }
      } catch (error) {
        console.warn(
          "Could not read auth session. Falling back to localStorage.",
          error
        );
      }

      // Fallback to the token already used by the application.
      if (!token) {
        token = localStorage.getItem("token");
      }

      // Attach JWT to every authenticated request.
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    } catch (error) {
      return Promise.reject(error);
    }
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,

  (error: AxiosError) => {
    if (error.response?.status === 401) {
      const data = error.response.data as
        | { message?: string }
        | undefined;

      const message = data?.message || "";

      if (
        message === "Invalid token" ||
        message === "No token provided"
      ) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }

    return Promise.reject(error);
  }
);

export default api;