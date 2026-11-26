import { apiRequest } from "./api";

export async function obtenerResumenAlumno(alumnoId) {
  return await apiRequest(
    `/api/alumnos/${alumnoId}/resumen`
  );
}