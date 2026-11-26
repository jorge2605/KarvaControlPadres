
import * as SecureStore from "expo-secure-store";

const API_URL = "https://api.jorgesantacruzcode.shop";

// Función que App.js utilizará para cerrar sesión
let onSesionExpirada = null;

export function configurarSesionExpirada(callback) {
  onSesionExpirada = callback;

  return () => {
    if (onSesionExpirada === callback) {
      onSesionExpirada = null;
    }
  };
}

export async function apiRequest(endpoint, options = {}) {
  const token = await SecureStore.getItemAsync("token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers,
    }
  );

  const texto = await response.text();

  let data = {};

  try {
    data = texto ? JSON.parse(texto) : {};
  } catch (error) {
    throw new Error(
      `Respuesta inválida del servidor (HTTP ${response.status})`
    );
  }

  if (response.status === 401 && token) {
    // Evita cerrar una sesión nueva por una petición antigua
    const tokenActual = await SecureStore.getItemAsync("token");

    if (tokenActual === token && onSesionExpirada) {
      await onSesionExpirada();
    }

    throw new Error(
      "Tu sesión ha expirado. Inicia sesión nuevamente."
    );
  }

  if (!response.ok) {
    throw new Error(
      data.mensaje ||
      data.msg ||
      `Error HTTP ${response.status}`
    );
  }

  return data;
}
