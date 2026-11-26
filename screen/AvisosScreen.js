
import React, { useState, useCallback } from "react";

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import {
  Bell,
  CalendarDays,
} from "lucide-react-native";

import { useFocusEffect } from "@react-navigation/native";

import MenuLateral from "../components/MenuLateral";

import { useAlumno } from "../context/AlumnoContext";

import { apiRequest } from "../services/api";

export default function AvisosScreen({ navigation, onCerrarSesion, }) {

  const { alumnoSeleccionado } = useAlumno();

  const [avisos, setAvisos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState(null);

  const cargarAvisos = useCallback(async (refrescar = false) => {

    if (!alumnoSeleccionado?.id) {
      setAvisos([]);
      setCargando(false);
      setActualizando(false);
      return;
    }

    try {
      setError(null);

      if (refrescar) {
        setActualizando(true);
      } else {
        setCargando(true);
      }

      const respuesta = await apiRequest(
        `/api/alumnos/${alumnoSeleccionado.id}/avisos`
      );

      const lista = Array.isArray(respuesta)
        ? respuesta
        : respuesta.avisos || [];

      setAvisos(lista);

    } catch (err) {

      console.error("Error al cargar avisos:", err);

      setError("No fue posible cargar los avisos escolares.");

    } finally {

      setCargando(false);
      setActualizando(false);

    }

  }, [alumnoSeleccionado?.id]);

  useFocusEffect(
    useCallback(() => {
      cargarAvisos();
    }, [cargarAvisos])
  );

  const formatearFecha = (fecha) => {

    if (!fecha) return "Aviso institucional";

    const texto = String(fecha);

    const partes = texto.substring(0, 10).split("-");

    if (partes.length !== 3) return texto;

    const [anio, mes, dia] = partes.map(Number);

    const fechaLocal = new Date(anio, mes - 1, dia);

    if (Number.isNaN(fechaLocal.getTime())) {
      return texto;
    }

    return fechaLocal.toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  };

  return (

    <SafeAreaView style={styles.safe}>

      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={actualizando}
            onRefresh={() => cargarAvisos(true)}
            colors={["#3975D7"]}
          />
        }
      >
        <Text style={styles.titulo}>
          Avisos escolares
        </Text>

        <Text style={styles.descripcion}>
          Comunicados y noticias de la institución.
        </Text>

        {cargando ? (

          <ActivityIndicator
            size="large"
            color="#3975D7"
            style={{ marginTop: 40 }}
          />

        ) : error ? (

          <View style={styles.vacio}>
            <Text style={styles.vacioTitulo}>
              Error al cargar avisos
            </Text>

            <Text style={styles.vacioTexto}>
              {error}
            </Text>
          </View>

        ) : avisos.length === 0 ? (

          <View style={styles.vacio}>

            <Bell size={35} color="#8995A3" />

            <Text style={styles.vacioTitulo}>
              Sin avisos
            </Text>

            <Text style={styles.vacioTexto}>
              No hay avisos escolares disponibles.
            </Text>

          </View>

        ) : (

          avisos.map((item, index) => (

            <View
              key={String(item.id ?? index)}
              style={styles.card}
            >

              <View style={styles.icono}>
                <Bell size={22} color="#3975D7" />
              </View>

              <View style={styles.contenido}>

                <Text style={styles.cardTitulo}>
                  {item.titulo || "Comunicado escolar"}
                </Text>

                <Text style={styles.mensaje}>
                  {item.mensaje || item.contenido || ""}
                </Text>

                <View style={styles.fecha}>

                  <CalendarDays
                    size={14}
                    color="#8995A3"
                  />

                  <Text style={styles.fechaTexto}>
                    {formatearFecha(
                      item.fecha_publicacion ||
                      item.fecha ||
                      item.creado_en
                    )}
                  </Text>

                </View>

              </View>

            </View>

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

  titulo: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#263F60",
  },

  descripcion: {
    fontSize: 13,
    color: "#8995A3",
    marginTop: 7,
    marginBottom: 25,
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#F5F7FA",
    padding: 16,
    borderRadius: 15,
    marginBottom: 15,
    gap: 12,
  },

  icono: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#E3EDFC",
    alignItems: "center",
    justifyContent: "center",
  },

  contenido: {
    flex: 1,
  },

  cardTitulo: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#263F60",
    marginBottom: 8,
  },

  mensaje: {
    fontSize: 12,
    lineHeight: 19,
    color: "#505B68",
  },

  fecha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 12,
  },

  fechaTexto: {
    fontSize: 10,
    color: "#8995A3",
  },

  vacio: {
    backgroundColor: "#F5F7FA",
    borderRadius: 15,
    padding: 30,
    alignItems: "center",
    marginTop: 15,
  },

  vacioTitulo: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#263F60",
    marginTop: 12,
  },

  vacioTexto: {
    fontSize: 12,
    color: "#8995A3",
    marginTop: 8,
    textAlign: "center",
  },

});
