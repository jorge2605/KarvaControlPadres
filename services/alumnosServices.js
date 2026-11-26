import { apiRequest } from "./api";

export async function obtenerAlumnos() {
  const respuesta = await apiRequest(
    "/api/alumnos",
    {
      method: "GET",
    }
  );
  
  return respuesta.alumnos;
}