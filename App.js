
import React, {
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Pressable,
  AppState,
} from "react-native";

import AppNavigator from "./navigation/AppNavigator";
import Login from "./screen/Login";

import {
  obtenerSesion,
  cerrarSesion,
} from "./services/authService";

import {
  configurarSesionExpirada,
} from "./services/api";

import {
  verificarAccesoFinanciero,
} from "./services/finanzasServices";

import {
  registrarDispositivoPush,
  desactivarDispositivoPush,
  escucharNotificaciones,
} from "./services/notificaciones";

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);
  const [verificando, setVerificando] = useState(false);
  const [accesoCompleto, setAccesoCompleto] = useState(false);
  const [errorFinanzas, setErrorFinanzas] = useState("");

  const comprobarFinanzas = useCallback(async () => {
    setVerificando(true);
    setErrorFinanzas("");

    try {
      const resultado =
        await verificarAccesoFinanciero();

      setAccesoCompleto(resultado.accesoCompleto);
    } catch (error) {
      setAccesoCompleto(false);
      setErrorFinanzas(
        error.message ||
        "No se pudo verificar tu cuenta"
      );
    } finally {
      setVerificando(false);
    }
  }, []);

  // Recuperar sesión guardada
  useEffect(() => {
    let activo = true;

    async function verificarSesion() {
      try {
        const sesion = await obtenerSesion();

        if (activo && sesion?.usuario) {
          setUsuario(sesion.usuario);
          await comprobarFinanzas();
        }
      } catch (error) {
        console.log(
          "Error al recuperar sesión:",
          error
        );
      } finally {
        if (activo) {
          setCargandoSesion(false);
        }
      }
    }

    verificarSesion();

    return () => {
      activo = false;
    };
  }, [comprobarFinanzas]);

  // Registrar dispositivo al iniciar o recuperar sesión
  useEffect(() => {
    if (!usuario?.id || usuario?.rol !== "PADRE") {
      return;
    }

    let activo = true;

    async function iniciarNotificaciones() {
      try {
        const resultado =
          await registrarDispositivoPush();

        if (activo && resultado) {
          console.log(
            "Dispositivo registrado para notificaciones push"
          );
        }
      } catch (error) {
        if (activo) {
          console.log(
            "Error configurando notificaciones:",
            error.message
          );
        }
      }
    }

    iniciarNotificaciones();

    return () => {
      activo = false;
    };
  }, [usuario?.id, usuario?.rol]);

  // Escuchar notificaciones mientras la aplicación está abierta
  useEffect(() => {
    const detener = escucharNotificaciones(
      (notificacion) => {
        console.log(
          "Notificación recibida:",
          notificacion.request.content
        );
      },
      (respuesta) => {
        const datos =
          respuesta.notification.request.content.data;

        console.log(
          "El usuario abrió una notificación:",
          datos
        );

        // Más adelante abriremos automáticamente
        // la pantalla del reporte o citatorio.
      }
    );

    return detener;
  }, []);

  // Cerrar sesión
  const finalizarSesion = useCallback(async () => {
    try {
      await desactivarDispositivoPush();
    } catch (error) {
      console.log(
        "No se pudo desactivar el dispositivo:",
        error.message
      );
    } finally {
      await cerrarSesion();

      setUsuario(null);
      setAccesoCompleto(false);
      setErrorFinanzas("");
    }
  }, []);

  // Gestionar sesión expirada
  useEffect(() => {
    return configurarSesionExpirada(
      finalizarSesion
    );
  }, [finalizarSesion]);

  // Inicio de sesión exitoso
  const loginExitoso = async (usuarioAutenticado) => {
    setUsuario(usuarioAutenticado);

    await comprobarFinanzas();
  };

  // Verificar finanzas al regresar a la aplicación
  useEffect(() => {
    const suscripcion = AppState.addEventListener(
      "change",
      (estado) => {
        if (estado === "active" && usuario) {
          comprobarFinanzas();
        }
      }
    );

    return () => suscripcion.remove();
  }, [usuario, comprobarFinanzas]);

  if (cargandoSesion || verificando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator
          size="large"
          color="#356AE6"
        />
        <Text style={styles.mensaje}>
          Verificando tu cuenta...
        </Text>
      </View>
    );
  }

  if (!usuario) {
    return (
      <Login
        onLoginSuccess={loginExitoso}
      />
    );
  }

  if (errorFinanzas) {
    return (
      <View style={styles.centrado}>
        <Text style={styles.titulo}>
          No se pudo verificar tu cuenta
        </Text>

        <Text style={styles.mensaje}>
          {errorFinanzas}
        </Text>

        <Pressable
          style={styles.boton}
          onPress={comprobarFinanzas}
        >
          <Text style={styles.textoBoton}>
            Reintentar
          </Text>
        </Pressable>

        <Pressable
          style={styles.botonSalir}
          onPress={finalizarSesion}
        >
          <Text style={styles.textoSalir}>
            Cerrar sesión
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <AppNavigator
      usuario={usuario}
      onCerrarSesion={finalizarSesion}
      accesoCompleto={accesoCompleto}
      onVerificarAcceso={comprobarFinanzas}
    />
  );
}

const styles = StyleSheet.create({
  centrado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F7FB",
    padding: 25,
  },
  titulo: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#172B4D",
    textAlign: "center",
  },
  mensaje: {
    marginTop: 14,
    color: "#8993A5",
    textAlign: "center",
    fontSize: 14,
  },
  boton: {
    backgroundColor: "#356AE6",
    paddingHorizontal: 35,
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 25,
  },
  textoBoton: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  botonSalir: {
    marginTop: 20,
  },
  textoSalir: {
    color: "#D32F2F",
    fontWeight: "600",
  },
});
