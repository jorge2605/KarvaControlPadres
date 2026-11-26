
import { apiRequest } from "./api";

export async function obtenerHistorialAlumno(alumnoId) {
  const respuesta = await apiRequest(
    `/api/alumnos/${alumnoId}/historial`
  );

  if (!Array.isArray(respuesta.actividades)) {
    throw new Error(
      "La API no devolvió una lista de actividades"
    );
  }

  return respuesta.actividades;
}
