import { apiRequest } from "./api";

export async function obtenerAvisosAlumno(alumnoId) {
  const respuesta = await apiRequest(
    `/api/alumnos/${alumnoId}/avisos`
  );

  return respuesta.avisos;
}