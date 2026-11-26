
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";

import { apiRequest } from "./api";

const CLAVE_PUSH_TOKEN = "karvacontrol_push_token";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function obtenerExpoPushToken() {
  if (Platform.OS !== "android" && Platform.OS !== "ios") {
    return null;
  }

  if (!Device.isDevice) {
    console.log(
      "Las notificaciones push requieren un dispositivo físico."
    );
    return null;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(
      "default",
      {
        name: "Notificaciones KarvaControl",
        importance: Notifications.AndroidImportance.MAX,
        sound: "default",
      }
    );
  }

  const permisos = await Notifications.getPermissionsAsync();

  let autorizado = permisos.granted;

  if (!autorizado && permisos.canAskAgain) {
    const nuevosPermisos =
      await Notifications.requestPermissionsAsync();

    autorizado = nuevosPermisos.granted;
  }

  if (!autorizado) {
    console.log("Permiso de notificaciones no concedido.");
    return null;
  }

  const projectId =
    Constants.easConfig?.projectId ??
    Constants.expoConfig?.extra?.eas?.projectId;

  if (!projectId) {
    throw new Error(
      "No se encontró el projectId de Expo."
    );
  }

  const resultado =
    await Notifications.getExpoPushTokenAsync({
      projectId,
    });

  return resultado.data;
}

export async function registrarDispositivoPush() {
  const tokenSesion =
    await SecureStore.getItemAsync("token");

  if (!tokenSesion) {
    return null;
  }

  const expoPushToken = await obtenerExpoPushToken();

  if (!expoPushToken) {
    return null;
  }

  // Evitar registrar un dispositivo después de cerrar sesión
  const tokenActual =
    await SecureStore.getItemAsync("token");

  if (!tokenActual || tokenActual !== tokenSesion) {
    return null;
  }

  const resultado = await apiRequest(
    "/api/notificaciones/dispositivos",
    {
      method: "POST",
      body: JSON.stringify({
        expo_push_token: expoPushToken,
        plataforma: Platform.OS,
      }),
    }
  );

  // Guardar solamente si sigue siendo la misma sesión.
  const tokenFinal =
    await SecureStore.getItemAsync("token");

  if (tokenFinal === tokenSesion) {
    await SecureStore.setItemAsync(
      CLAVE_PUSH_TOKEN,
      expoPushToken
    );
  } else {
    // Una solicitud iniciada antes del cierre de sesión
    // pudo registrar el dispositivo. Intentar desactivarlo.
    try {
      await fetch(
        "https://api.jorgesantacruzcode.shop/api/notificaciones/dispositivos",
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenSesion}`,
          },
          body: JSON.stringify({
            expo_push_token: expoPushToken,
          }),
        }
      );
    } catch (error) {
      console.log("No se pudo revertir el registro push.");
    }
  }

  return resultado;
}

export async function desactivarDispositivoPush() {
  const token = await SecureStore.getItemAsync(
    CLAVE_PUSH_TOKEN
  );

  if (!token) {
    return;
  }

  await apiRequest(
    "/api/notificaciones/dispositivos",
    {
      method: "DELETE",
      body: JSON.stringify({
        expo_push_token: token,
      }),
    }
  );

  await SecureStore.deleteItemAsync(
    CLAVE_PUSH_TOKEN
  );
}

export function escucharNotificaciones(
  alRecibir,
  alPresionar
) {
  const recibida =
    Notifications.addNotificationReceivedListener(
      (notificacion) => {
        alRecibir?.(notificacion);
      }
    );

  const presionada =
    Notifications.addNotificationResponseReceivedListener(
      (respuesta) => {
        alPresionar?.(respuesta);
      }
    );

  return () => {
    recibida.remove();
    presionada.remove();
  };
}
