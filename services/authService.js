
import * as SecureStore from "expo-secure-store";
import { apiRequest } from "./api";

export async function iniciarSesion(correo, password) {
  const respuesta = await apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({
      correo,
      password,
    }),
  });

  if (!respuesta.token || !respuesta.usuario) {
    throw new Error("Respuesta de inicio de sesión inválida");
  }

  await SecureStore.setItemAsync(
    "token",
    respuesta.token
  );

  await SecureStore.setItemAsync(
    "usuario",
    JSON.stringify(respuesta.usuario)
  );

  return respuesta;
}

export async function cerrarSesion() {
  await SecureStore.deleteItemAsync("token");
  await SecureStore.deleteItemAsync("usuario");
}

export async function obtenerSesion() {
  const token = await SecureStore.getItemAsync("token");
  const usuario = await SecureStore.getItemAsync("usuario");

  if (!token || !usuario) {
    return null;
  }

  try {
    return {
      token,
      usuario: JSON.parse(usuario),
    };
  } catch (error) {
    await cerrarSesion();
    return null;
  }
}
