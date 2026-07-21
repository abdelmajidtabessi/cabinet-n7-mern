import axios from "axios";
import { getStoredAuth, clearStoredAuth } from "./authState.js";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const api = axios.create({ baseURL });
export const authApi = axios.create({ baseURL });

authApi.interceptors.request.use((config) => {
  const auth = getStoredAuth();
  if (auth?.token) {
    config.headers = { ...config.headers, Authorization: `Bearer ${auth.token}` };
  }
  return config;
});

authApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearStoredAuth();
    }
    return Promise.reject(error);
  }
);

export function fmtPrice(n) {
  return new Intl.NumberFormat("fr-TN", { style: "currency", currency: "TND" }).format(n);
}

export function accession(idx) {
  return "N° " + String(idx + 1).padStart(3, "0");
}

export const CATEGORIES = ["Maison", "Mode", "Tech", "Papeterie", "Beauté"];
