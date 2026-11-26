
import { obtenerHistorialAlumno } from "./historialService";

const tiposPorIndicador = {
  Inasistencias: ["Inasistencia"],
  "Tareas hoy": ["Tarea"],
  "Tareas pendientes": ["Tarea"],
  Reportes: ["Reporte"],
  Citatorios: ["Citatorio"],
};

export async function obtenerRegistrosIndicador(
  alumnoId,
  tituloIndicador
) {
  const tipos = tiposPorIndicador[tituloIndicador];

  if (!tipos) {
    throw new Error("Indicador no reconocido");
  }

  const actividades = await obtenerHistorialAlumno(alumnoId);

  return actividades
    .filter((actividad) => {
      if (!tipos.includes(actividad.titulo)) {
        return false;
      }

      const detalle = actividad.detalle || {};

      // Tareas pendientes y no entregadas
      if (
        tituloIndicador === "Tareas hoy" ||
        tituloIndicador === "Tareas pendientes"
      ) {
        const estado = String(
          detalle.estado || ""
        ).toUpperCase();

        return estado === "SIN_CALIFICAR";
      }

      // Citatorios pendientes
      if (tituloIndicador === "Citatorios") {
        return String(
          detalle.estado || ""
        ).toUpperCase() === "PENDIENTE";
      }

      return true;
    })
    .map((actividad) => ({
      ...actividad,
      nombre:
        actividad.detalle?.titulo ||
        actividad.detalle?.motivo ||
        actividad.descripcion ||
        actividad.titulo,
    }));
}
