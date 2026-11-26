
import { apiRequest } from "./api";

/**
 * Obtiene la información financiera del padre autenticado.
 *
 * La API identifica al padre mediante el token JWT.
 */
export async function obtenerMiEstadoCuenta() {
  const respuesta = await apiRequest(
    "/api/padres/finanzas/mi-cuenta",
    {
      method: "GET",
    }
  );

  if (respuesta.status !== "ok") {
    throw new Error(
      respuesta.mensaje ||
      "No se pudo consultar el estado de cuenta"
    );
  }

  return respuesta;
}

export async function verificarAccesoFinanciero() {
  const respuesta = await obtenerMiEstadoCuenta();

  return {
    accesoCompleto: respuesta.acceso_completo === true,
    cuentas: respuesta.cuentas || [],
  };
}