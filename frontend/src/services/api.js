import axios from "axios";
import { getToken, logout } from "./auth";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: { "Content-Type": "application/json" },
});

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 401 = not logged in / token expired -> go to login
// 403 = logged in but this role is not allowed to do it
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;

    if (status === 401) {
      logout();
      window.location.href = "/";
    } else if (status === 403) {
      alert("You are not allowed to do this.");
    }

    return Promise.reject(err);
  }
);

export default api;
