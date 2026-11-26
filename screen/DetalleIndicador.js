import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Pressable,
  ActivityIndicator,
} from "react-native";

import {
  ChevronLeft,
  ClipboardList,
  CalendarDays,
  RefreshCw,
} from "lucide-react-native";

import { useAlumno } from "../context/AlumnoContext";

import {
  obtenerRegistrosIndicador,
} from "../services/indicadoresService";

function formatearFecha(fecha) {
  if (!fecha) return "Fecha no disponible";

  const partes = String(fecha)
    .substring(0, 10)
    .split("-")
    .map(Number);

  if (partes.length !== 3) {
    return String(fecha);
  }

  const [anio, mes, dia] = partes;
  const fechaLocal = new Date(anio, mes - 1, dia);

  if (Number.isNaN(fechaLocal.getTime())) {
    return String(fecha);
  }

  return fechaLocal.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatearEstado(estado) {
  if (!estado) return "";

  return String(estado)
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letra) => letra.toUpperCase());
}

export default function DetalleIndicador({
  navigation,
  route,
}) {
  const { indicador } = route.params;

  const { alumnoSeleccionado } = useAlumno();

  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [recarga, setRecarga] = useState(0);

  const Icon = indicador.icono || ClipboardList;

  useEffect(() => {
    let activo = true;

    async function cargarRegistros() {
      setRegistros([]);
      setError(null);
      setCargando(true);

      if (!alumnoSeleccionado?.id) {
        setCargando(false);
        return;
      }

      try {
        const datos = await obtenerRegistrosIndicador(
          alumnoSeleccionado.id,
          indicador.titulo
        );

        if (activo) {
          setRegistros(datos);
        }
      } catch (err) {
        if (activo) {
          console.error(
            "Error al cargar indicador:",
            err
          );

          setError(err.message);
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargarRegistros();

    return () => {
      activo = false;
    };
  }, [
    alumnoSeleccionado?.id,
    indicador.titulo,
    recarga,
  ]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container}>
        <Pressable
          style={styles.regresar}
          onPress={() => navigation.goBack()}
        >
          <ChevronLeft
            size={23}
            color="#263F60"
          />

          <Text style={styles.textoRegresar}>
            Regresar
          </Text>
        </Pressable>

        <View style={styles.encabezado}>
          <View
            style={[
              styles.icono,
              {
                backgroundColor:
                  indicador.color || "#356AE6",
              },
            ]}
          >
            <Icon size={27} color="#FFFFFF" />
          </View>

          <View style={styles.info}>
            <Text style={styles.titulo}>
              {indicador.titulo}
            </Text>

            <Text style={styles.descripcion}>
              Detalle de actividad escolar
            </Text>
          </View>
        </View>

        <View style={styles.resumen}>
          <Text style={styles.valor}>
            {cargando ? "..." : error ? "—" : registros.length}
          </Text>

          <Text style={styles.resumenTexto}>
            Total de registros
          </Text>
        </View>

        <View style={styles.seccionTitulo}>
          <ClipboardList
            size={19}
            color="#263F60"
          />

          <Text style={styles.subtitulo}>
            Detalle de registros
          </Text>
        </View>

        {cargando ? (
          <ActivityIndicator
            size="large"
            color="#356AE6"
            style={{ marginTop: 30 }}
          />
        ) : error ? (
          <View style={styles.vacio}>
            <Text style={styles.vacioTitulo}>
              No se pudieron cargar los registros
            </Text>

            <Text style={styles.vacioTexto}>
              {error}
            </Text>

            <Pressable
              onPress={() => setRecarga((valor) => valor + 1)}
              style={{ marginTop: 16 }}
            >
              <RefreshCw
                size={23}
                color="#356AE6"
              />
            </Pressable>
          </View>
        ) : registros.length === 0 ? (
          <View style={styles.vacio}>
            <Text style={styles.vacioTitulo}>
              Sin registros
            </Text>

            <Text style={styles.vacioTexto}>
              No hay información disponible en esta sección.
            </Text>
          </View>
        ) : (
          registros.map((item) => (
            <Pressable
              key={item.id}
              style={styles.card}
              onPress={() =>
                navigation.navigate(
                  "DetalleActividad",
                  {
                    titulo: item.titulo,
                    fecha: item.fecha,
                    hora: item.hora,
                    descripcion: item.descripcion,
                    detalle: item.detalle,
                    registro_id: item.registro_id,
                    color: indicador.color,
                  }
                )
              }
            >
              <Text style={styles.cardTitulo}>
                {item.nombre}
              </Text>

              <Text style={styles.cardFecha}>
                {formatearFecha(item.fecha)}
                {item.hora && item.hora !== "00:00"
                  ? ` · ${item.hora}`
                  : ""}
              </Text>

              {item.detalle?.estado ? (
                <Text
                  style={[
                    styles.cardFecha,
                    { color: "#356AE6" },
                  ]}
                >
                  Estado: {formatearEstado(
                    item.detalle.estado
                  )}
                </Text>
              ) : null}

              {item.detalle?.observaciones ? (
                <Text style={styles.cardFecha}>
                  Observaciones: {
                    item.detalle.observaciones
                  }
                </Text>
              ) : null}
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  container: {
    flex: 1,
    paddingHorizontal: 20,
  },

  regresar: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
    marginBottom: 30,
    gap: 5,
  },

  textoRegresar: {
    color: "#263F60",
    fontSize: 14,
    fontWeight: "600",
  },

  encabezado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },

  icono: {
    width: 58,
    height: 58,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  info: {
    flex: 1,
  },

  titulo: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#263F60",
  },

  descripcion: {
    fontSize: 12,
    color: "#8995A3",
    marginTop: 5,
  },

  resumen: {
    backgroundColor: "#F3F6FA",
    borderRadius: 16,
    padding: 22,
    marginTop: 30,
    marginBottom: 30,
  },

  valor: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#263F60",
  },

  resumenTexto: {
    color: "#8995A3",
    fontSize: 12,
    marginTop: 5,
  },

  seccionTitulo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 15,
  },

  subtitulo: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#263F60",
  },

  card: {
    padding: 17,
    borderRadius: 13,
    backgroundColor: "#F5F7FA",
    marginBottom: 12,
  },

  cardTitulo: {
    fontSize: 13,
    fontWeight: "600",
    color: "#263F60",
  },

  cardFecha: {
    fontSize: 11,
    color: "#8995A3",
    marginTop: 7,
  },

  vacio: {
    backgroundColor: "#F5F7FA",
    borderRadius: 15,
    padding: 25,
    alignItems: "center",
  },

  vacioTitulo: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#263F60",
  },

  vacioTexto: {
    fontSize: 12,
    color: "#8995A3",
    marginTop: 8,
    textAlign: "center",
  },

});
