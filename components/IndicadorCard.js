
import React from "react";

import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from "react-native";

export default function IndicadorCard({ item, onPress }) {
  const Icon = item.icono;

  return (
    <Pressable
      style={styles.container}
      onPress={() => onPress && onPress(item)}
    >
      <View
        style={[
          styles.icono,
          { backgroundColor: item.color },
        ]}
      >
        <Icon size={21} color="#FFFFFF" />

        <Text style={styles.valor}>
          {item.valor}
        </Text>
      </View>

      <Text style={styles.titulo}>
        {item.titulo}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 65,
    alignItems: "center",
  },

  icono: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  valor: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginTop: 2,
  },

  titulo: {
    fontSize: 10,
    fontWeight: "600",
    color: "#333333",
    textAlign: "center",
    marginTop: 7,
  },
});
