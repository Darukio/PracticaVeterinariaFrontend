// cliente axios reutilizable
import axios from "axios";

export const API_BASE = import.meta.env.API_BASE || "http://localhost:3000/api";
console.log("API_BASE =", API_BASE);

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10_000, // 10s (opcional)
  headers: {
    "Content-Type": "application/json",
  },
});

// interceptor axios: sólo procesa los formatos que usa tu backend
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const resp = error.response;

    // 1) { error: "..." }
    if (resp?.data?.error) {
      return Promise.reject(new Error(resp.data.error));
    }

    // 2) { errors: [ { msg, param, ... }, ... ] } -> unir mensajes
    if (Array.isArray(resp?.data?.errors) && resp.data.errors.length > 0) {
      const mensajes = resp.data.errors.map((e) => e.msg || JSON.stringify(e));
      return Promise.reject(new Error(mensajes.join("; ")));
    }

    // 3) Mensaje genérico si no vino el formato esperado
    return Promise.reject(
      new Error(
        `Error del servidor: ${resp?.data}` || resp?.statusText || error.message
      )
    );
  }
);

export default api;
