
import { apiRequest } from "./api";

export async function obtenerCalificacionesPublicadas(alumnoId) {
  if (!alumnoId) {
    throw new Error("Debes seleccionar un alumno");
  }

  return apiRequest(
    `/api/padre/alumnos/${alumnoId}/calificaciones-publicadas`
  );
}
