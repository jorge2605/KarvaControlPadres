import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { GraduationCap } from "lucide-react-native";

export default function EncabezadoAlumno({ alumno }) {
  if (!alumno) return null;

  const nombreCompleto =
    alumno.nombreCompleto ||
    [
      alumno.nombre,
      alumno.apellido_paterno,
      alumno.apellido_materno,
    ].filter(Boolean).join(" ");

  const gradoGrupo = [
    alumno.grado ? `${alumno.grado}°` : null,
    alumno.grupo ? `${alumno.grupo.toUpperCase()}` : null,
  ].filter(Boolean).join(" · ");

  return (
    <View style={styles.container}>
      <Text style={styles.nombre}>
        {nombreCompleto}
      </Text>

      {gradoGrupo ? (
        <Text style={styles.grado}>
          <GraduationCap color={"#343ca8"} size={16}/> {gradoGrupo}
        </Text>
      ) : null}

      <Text style={styles.subtitulo}>
        Resumen de actividad escolar
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 0,
    marginBottom: 25,
  },

  nombre: {
    fontSize: 17,
    fontWeight: "700",
    color: "#252525",
  },

  grado: {
    fontSize: 13,
    color: "#356AE6",
    fontWeight: "600",
    marginTop: 5,
  },

  subtitulo: {
    fontSize: 12,
    color: "#999999",
    marginTop: 7,
  },
});