
import React from "react";
import { View, StyleSheet, } from "react-native";
import IndicadorCard from "./IndicadorCard";

export default function ResumenIndicadores({ indicadores, onSeleccionar, }) {
  return (
    <View style={styles.container}>
      {indicadores.map((item) => (
        <IndicadorCard
          key={item.id}
          item={item}
          onPress={onSeleccionar}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    gap: 15,
    marginBottom: 32,
  },
});
