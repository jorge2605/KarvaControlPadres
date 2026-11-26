
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { iniciarSesion } from "../services/authService";

export default function Login({ onLoginSuccess }) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);

  const manejarLogin = async () => {
    if (!correo.trim() || !password) {
      Alert.alert(
        "Atención",
        "Ingresa tu correo y contraseña"
      );
      return;
    }

    try {
      setCargando(true);

      const respuesta = await iniciarSesion(
        correo.trim().toLowerCase(),
        password
      );

      if (respuesta.status === "ok") {
        onLoginSuccess(respuesta.usuario);
      }
    } catch (error) {
      Alert.alert(
        "Error al iniciar sesión",
        error.message
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.contenedor}
      behavior={
        Platform.OS === "ios" ? "padding" : undefined
      }
    >
      <View style={styles.tarjeta}>
        <Text style={styles.logo}>🎓</Text>

        <Text style={styles.titulo}>
          KarvaControl
        </Text>

        <Text style={styles.subtitulo}>
          Acceso para padres de familia
        </Text>

        <Text style={styles.etiqueta}>
          Correo electrónico
        </Text>

        <TextInput
          style={styles.input}
          placeholder="correo@ejemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={correo}
          onChangeText={setCorreo}
        />

        <Text style={styles.etiqueta}>
          Contraseña
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Ingresa tu contraseña"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={[
            styles.boton,
            cargando && styles.botonDeshabilitado,
          ]}
          onPress={manejarLogin}
          disabled={cargando}
        >
          {cargando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.textoBoton}>
              Iniciar sesión
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: "#F3F6FB",
    justifyContent: "center",
    padding: 24,
  },
  tarjeta: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 25,
    elevation: 4,
  },
  logo: {
    fontSize: 48,
    textAlign: "center",
    marginBottom: 10,
  },
  titulo: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    color: "#183B63",
  },
  subtitulo: {
    textAlign: "center",
    color: "#777",
    marginBottom: 30,
    marginTop: 5,
  },
  etiqueta: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 7,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D8DFE8",
    borderRadius: 10,
    padding: 13,
    marginBottom: 18,
    fontSize: 16,
  },
  boton: {
    backgroundColor: "#2370DC",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  botonDeshabilitado: {
    opacity: 0.6,
  },
  textoBoton: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
