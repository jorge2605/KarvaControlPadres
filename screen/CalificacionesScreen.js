
import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from "react-native";

import { useAlumno } from "../context/AlumnoContext";

import {
  obtenerCalificacionesPublicadas,
} from "../services/calificacionesService";

export default function CalificacionesScreen({ navigation }) {
  const {
    alumnoSeleccionado,
    cargandoAlumnos,
    errorAlumnos,
  } = useAlumno();

  const [calificaciones, setCalificaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState("");

  const alumnoId = alumnoSeleccionado?.id;

  const cargarCalificaciones = useCallback(async () => {
    if (!alumnoId) {
      setCalificaciones([]);
      setCargando(false);
      setActualizando(false);
      return;
    }

    try {
      setError("");

      const respuesta =
        await obtenerCalificacionesPublicadas(alumnoId);

      if (respuesta.status !== "ok") {
        throw new Error(
          respuesta.mensaje ||
          "No fue posible consultar las calificaciones"
        );
      }

      setCalificaciones(
        Array.isArray(respuesta.calificaciones)
          ? respuesta.calificaciones
          : []
      );
    } catch (err) {
      setError(
        err.message || "Error al consultar calificaciones"
      );
      setCalificaciones([]);
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  }, [alumnoId]);

  useEffect(() => {
    let vigente = true;

    // Se reinicia la lista al cambiar de alumno.
    setCalificaciones([]);
    setCargando(true);

    if (!cargandoAlumnos) {
      cargarCalificaciones();
    }

    return () => {
      vigente = false;
    };
  }, [cargandoAlumnos, cargarCalificaciones]);

  const refrescar = async () => {
    setActualizando(true);
    await cargarCalificaciones();
  };

  const mostrarPromedio = (valor) => {
    if (valor === null || valor === undefined) {
      return "--";
    }

    const numero = Number(valor);

    return Number.isFinite(numero)
      ? numero.toFixed(2)
      : "--";
  };

  return (
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.botonVolver}
        >
          <Text style={styles.textoVolver}>‹ Volver</Text>
        </TouchableOpacity>

        <Text style={styles.titulo}>
          Calificaciones
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.contenido}
        refreshControl={
          <RefreshControl
            refreshing={actualizando}
            onRefresh={refrescar}
            colors={["#356AE6"]}
          />
        }
      >
        {alumnoSeleccionado && (
          <TouchableOpacity
            style={styles.tarjetaAlumno}
            onPress={() =>
              navigation.navigate("SeleccionarAlumno")
            }
          >
            <View>
              <Text style={styles.etiquetaAlumno}>
                Alumno seleccionado
              </Text>

              <Text style={styles.nombreAlumno}>
                {alumnoSeleccionado.nombreCompleto}
              </Text>

              <Text style={styles.grupoAlumno}>
                {alumnoSeleccionado.grado}°
                {" "}
                {alumnoSeleccionado.grupo}
              </Text>
            </View>

            <Text style={styles.cambiar}>
              Cambiar
            </Text>
          </TouchableOpacity>
        )}

        {(cargando || cargandoAlumnos) ? (
          <View style={styles.centrado}>
            <ActivityIndicator
              size="large"
              color="#356AE6"
            />
            <Text style={styles.mensaje}>
              Consultando calificaciones...
            </Text>
          </View>
        ) : error || errorAlumnos ? (
          <View style={styles.tarjeta}>
            <Text style={styles.error}>
              {error || errorAlumnos}
            </Text>

            <TouchableOpacity
              style={styles.botonReintentar}
              onPress={() => {
                setCargando(true);
                cargarCalificaciones();
              }}
            >
              <Text style={styles.textoReintentar}>
                Reintentar
              </Text>
            </TouchableOpacity>
          </View>
        ) : !alumnoSeleccionado ? (
          <View style={styles.tarjeta}>
            <Text style={styles.mensaje}>
              Selecciona un alumno para consultar
              sus calificaciones.
            </Text>
          </View>
        ) : calificaciones.length === 0 ? (
          <View style={styles.tarjeta}>
            <Text style={styles.vacioTitulo}>
              Sin calificaciones publicadas
            </Text>

            <Text style={styles.mensaje}>
              Los resultados aparecerán aquí cuando
              los maestros publiquen las evaluaciones.
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.seccionTitulo}>
              Resultados publicados
            </Text>

            {calificaciones.map((item, index) => (
              <View
                key={String(
                  item.publicacion_id ??
                  `${item.materia}-${item.periodo}-${index}`
                )}
                style={styles.tarjeta}
              >
                <Text style={styles.materia}>
                  {item.materia || "Materia"}
                </Text>

                <Text style={styles.periodo}>
                  {item.periodo || "Periodo"}
                </Text>

                <View style={styles.filaPromedio}>
                  <Text style={styles.etiquetaPromedio}>
                    Promedio final
                  </Text>

                  <Text style={styles.promedio}>
                    {mostrarPromedio(item.promedio)}
                  </Text>
                </View>

                {item.fecha_publicacion && (
                  <Text style={styles.fecha}>
                    Publicado:{" "}
                    {String(
                      item.fecha_publicacion
                    ).slice(0, 10)}
                  </Text>
                )}
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: "#F4F6FA",
  },
  encabezado: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  botonVolver: {
    marginBottom: 10,
  },
  textoVolver: {
    color: "#356AE6",
    fontSize: 16,
    fontWeight: "600",
  },
  titulo: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#172033",
  },
  contenido: {
    padding: 18,
    paddingBottom: 45,
  },
  tarjetaAlumno: {
    backgroundColor: "#E8F0FF",
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  etiquetaAlumno: {
    fontSize: 12,
    color: "#64748B",
  },
  nombreAlumno: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#172033",
    marginTop: 4,
  },
  grupoAlumno: {
    fontSize: 13,
    color: "#475569",
    marginTop: 4,
  },
  cambiar: {
    color: "#356AE6",
    fontWeight: "bold",
  },
  centrado: {
    paddingVertical: 50,
    alignItems: "center",
  },
  tarjeta: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 14,
    marginBottom: 14,
    elevation: 2,
  },
  seccionTitulo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#172033",
    marginBottom: 14,
  },
  materia: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#172033",
  },
  periodo: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 5,
  },
  filaPromedio: {
    marginTop: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  etiquetaPromedio: {
    fontSize: 15,
    color: "#475569",
  },
  promedio: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#356AE6",
  },
  fecha: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 14,
  },
  mensaje: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 10,
    textAlign: "center",
  },
  vacioTitulo: {
    fontSize: 17,
    fontWeight: "bold",
    textAlign: "center",
    color: "#172033",
  },
  error: {
    color: "#DC2626",
    fontSize: 14,
    marginBottom: 15,
  },
  botonReintentar: {
    backgroundColor: "#356AE6",
    padding: 12,
    borderRadius: 9,
    alignItems: "center",
  },
  textoReintentar: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
});
