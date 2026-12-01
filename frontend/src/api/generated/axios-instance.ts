import axios from "axios";

export const AXIOS_INSTANCE = axios.create({
  baseURL: "",
});
AXIOS_INSTANCE.interceptors.request.use(
  (config) => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Expirovaný / neplatný token -> odhlásiť a poslať na login
AXIOS_INSTANCE.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url: string = error?.config?.url ?? "";
    const hadToken = !!localStorage.getItem("token");

    if (
      hadToken &&
      (status === 401 || status === 403) &&
      !url.startsWith("/api/auth/login") &&
      !url.startsWith("/api/auth/register")
    ) {
      localStorage.removeItem("token");
      window.location.assign("/login");
    }

    return Promise.reject(error);
  },
);
