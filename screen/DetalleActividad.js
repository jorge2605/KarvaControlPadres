
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  BookOpen,
  FileText,
  AlertCircle,
  LogIn,
  LogOut,
  CheckCircle,
  UserRound,
  GraduationCap,
  Award,
} from "lucide-react-native";

const iconos = {
  Tarea: BookOpen,
  Inasistencia: CalendarDays,
  Citatorio: FileText,
  Reporte: AlertCircle,
  Entrada: LogIn,
  Salida: LogOut,
  Retardo: Clock,
};

function mostrarValor(valor, alternativo = "No disponible") {
  if (valor === null || valor === undefined || valor === "") {
    return alternativo;
  }

  return String(valor);
}

function formatearEstado(estado) {
  if (!estado) return "No disponible";

  return String(estado)
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letra) => letra.toUpperCase());
}

function formatearFecha(fecha) {
  if (!fecha) return "No disponible";

  const texto = String(fecha);
  const partes = texto.substring(0, 10).split("-");

  if (partes.length !== 3) return texto;

  const [anio, mes, dia] = partes.map(Number);
  const fechaLocal = new Date(anio, mes - 1, dia);

  if (Number.isNaN(fechaLocal.getTime())) return texto;

  return fechaLocal.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatearCalificacion(calificacion, puntosMaximos) {
  if (
    calificacion === null ||
    calificacion === undefined ||
    calificacion === ""
  ) {
    return "Sin calificar";
  }

  if (
    puntosMaximos !== null &&
    puntosMaximos !== undefined &&
    puntosMaximos !== ""
  ) {
    return `${calificacion} / ${puntosMaximos}`;
  }

  return String(calificacion);
}

export default function DetalleActividad({ navigation, route }) {
  const {
    titulo = "Actividad",
    fecha,
    hora,
    color,
    descripcion,
    detalle = {},
  } = route.params || {};

  const datos = detalle || {};
  const Icono = iconos[titulo] || FileText;

  const esTarea = titulo === "Tarea";

  const tituloPrincipal = esTarea
    ? mostrarValor(datos.titulo, "Tarea")
    : titulo;

  const estado = formatearEstado(
    datos.estado ||
      datos.estado_tarea ||
      datos.estado_justificacion
  );

  const observaciones = mostrarValor(
    datos.observaciones,
    "Sin observaciones adicionales."
  );

  const filas = [];

  function agregarFila(label, valor, icono = FileText) {
    if (
      valor === null ||
      valor === undefined ||
      valor === ""
    ) {
      return;
    }

    filas.push({
      label,
      value: String(valor),
      Icono: icono,
    });
  }

  agregarFila("Fecha", formatearFecha(fecha), CalendarDays);

  if (hora && hora !== "00:00") {
    agregarFila("Hora", hora, Clock);
  }

  // =====================================
  // INFORMACIÓN DE LAS TAREAS
  // =====================================

  if (esTarea) {
    agregarFila(
      "Materia",
      mostrarValor(datos.materia),
      BookOpen
    );

    agregarFila(
      "Maestro",
      mostrarValor(datos.maestro),
      UserRound
    );

    agregarFila(
      "Fecha de entrega",
      datos.fecha_entrega
        ? formatearFecha(datos.fecha_entrega)
        : "Sin fecha de entrega",
      CalendarDays
    );

    agregarFila(
      "Estado",
      formatearEstado(
        datos.estado_entrega || datos.estado
      ),
      CheckCircle
    );

    agregarFila(
      "Calificación",
      formatearCalificacion(
        datos.calificacion,
        datos.puntos_maximos
      ),
      Award
    );

    if (datos.categoria) {
      agregarFila(
        "Categoría",
        datos.categoria,
        GraduationCap
      );
    }
  }

  // =====================================
  // REPORTES
  // =====================================

  if (titulo === "Reporte") {
    agregarFila(
      "Título del reporte",
      datos.titulo,
      FileText
    );

    agregarFila(
      "Estado",
      formatearEstado(datos.estado),
      CheckCircle
    );
  }

  // =====================================
  // CITATORIOS
  // =====================================

  if (titulo === "Citatorio") {
    agregarFila(
      "Motivo",
      datos.descripcion,
      FileText
    );

    agregarFila(
      "Fecha del citatorio",
      datos.fecha_citatorio
        ? formatearFecha(datos.fecha_citatorio)
        : null,
      CalendarDays
    );

    agregarFila(
      "Estado",
      formatearEstado(datos.estado),
      CheckCircle
    );
  }

  // =====================================
  // INASISTENCIAS
  // =====================================

  if (titulo === "Inasistencia") {
    agregarFila(
      "Justificación",
      datos.motivo_justificacion,
      FileText
    );

    agregarFila(
      "Estado de justificación",
      datos.estado_justificacion
        ? formatearEstado(datos.estado_justificacion)
        : null,
      CheckCircle
    );
  }

  // =====================================
  // ENTRADAS, SALIDAS Y RETARDOS
  // =====================================

  if (
    titulo === "Entrada" ||
    titulo === "Salida" ||
    titulo === "Retardo"
  ) {
    agregarFila(
      "Estado de asistencia",
      datos.estado
        ? formatearEstado(datos.estado)
        : null,
      CheckCircle
    );
  }

  agregarFila(
    "Responsable",
    datos.responsable,
    UserRound
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={23} color="#172B4D" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          Detalle de actividad
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mainCard}>
          <View
            style={[
              styles.iconContainer,
              {
                backgroundColor: color || "#356AE6",
              },
            ]}
          >
            <Icono size={32} color="#FFFFFF" />
          </View>

          <Text style={styles.activityTitle}>
            {tituloPrincipal}
          </Text>

          {esTarea && datos.materia ? (
            <Text style={styles.subjectText}>
              {datos.materia}
            </Text>
          ) : null}

          <Text style={styles.activityDescription}>
            {mostrarValor(
              esTarea
                ? datos.descripcion || descripcion
                : descripcion || datos.descripcion,
              "Sin descripción disponible."
            )}
          </Text>

          {estado !== "No disponible" && (
            <View style={styles.statusContainer}>
              <CheckCircle
                size={16}
                color="#356AE6"
              />

              <Text style={styles.statusText}>
                {estado}
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.sectionTitle}>
          Información del registro
        </Text>

        <View style={styles.detailsCard}>
          {filas.map((fila, indice) => {
            const IconoFila = fila.Icono;

            return (
              <DetailRow
                key={`${fila.label}-${indice}`}
                icon={
                  <IconoFila
                    size={20}
                    color="#356AE6"
                  />
                }
                label={fila.label}
                value={fila.value}
              />
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>
          Observaciones
        </Text>

        <View style={styles.observationsCard}>
          <Text style={styles.observationsText}>
            {observaciones}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function DetailRow({ icon, label, value }) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        {icon}
      </View>

      <View style={styles.detailTextContainer}>
        <Text style={styles.detailLabel}>
          {label}
        </Text>

        <Text style={styles.detailValue}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FB",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 20,
    backgroundColor: "#FFFFFF",
    gap: 15,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#F0F3F8",
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#172B4D",
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  mainCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
    marginBottom: 25,
  },

  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  activityTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#172B4D",
    textAlign: "center",
  },

  subjectText: {
    fontSize: 14,
    color: "#356AE6",
    fontWeight: "600",
    marginTop: 8,
    textAlign: "center",
  },

  activityDescription: {
    fontSize: 13,
    color: "#8993A5",
    textAlign: "center",
    lineHeight: 21,
    marginTop: 9,
  },

  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#EAF1FF",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    marginTop: 18,
  },

  statusText: {
    color: "#356AE6",
    fontWeight: "bold",
    fontSize: 12,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 12,
  },

  detailsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 25,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F2F6",
  },

  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F0F4FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  detailTextContainer: {
    flex: 1,
  },

  detailLabel: {
    color: "#8993A5",
    fontSize: 11,
  },

  detailValue: {
    color: "#172B4D",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
  },

  observationsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
  },

  observationsText: {
    color: "#657189",
    fontSize: 13,
    lineHeight: 22,
  },
});
