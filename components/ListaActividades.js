
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ClipboardList } from "lucide-react-native";
import ActividadItem from "./ActividadItem";

export default function ListaActividades({ actividades = [] }) {
  const navigation = useNavigation();

  const abrirDetalle = (item) => {
    navigation.navigate("DetalleActividad", {
      titulo: item.titulo,
      fecha: item.fecha,
      hora: item.hora,
      color: item.color,
      descripcion: item.descripcion,
      detalle: item.detalle || {},
      registro_id: item.registro_id,
    });
  };

  return (
    <View style={styles.seccion}>
      <View style={styles.tituloSeccion}>
        <ClipboardList size={19} color="#263F60" />

        <Text style={styles.titulo}>
          Actividades
        </Text>
      </View>

      {actividades.map((item, index) => (
        <ActividadItem
          key={item.id ?? index}
          item={item}
          onPress={() => abrirDetalle(item)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  seccion: {
    marginBottom: 30,
  },

  tituloSeccion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },

  titulo: {
    fontSize: 16,
    fontWeight: "700",
    color: "#263F60",
  },
});
