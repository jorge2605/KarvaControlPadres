
import React from "react";

import {
  Alert,
  Text,
  View,
  StyleSheet,
  Pressable,
  ScrollView,
} from "react-native";

import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  House,
  Bell,
  History,
  Settings,
  GraduationCap,
  LogOut,
  Wallet,
  ChevronRight,
  LockKeyhole,
  RefreshCw,
} from "lucide-react-native";

import Inicio from "../screen/Inicio";
import AvisosScreen from "../screen/AvisosScreen";
import HistorialScreen from "../screen/HistorialScreen";
import DetalleIndicador from "../screen/DetalleIndicador";
import SeleccionarAlumno from "../screen/SeleccionarAlumno";
import DetalleActividad from "../screen/DetalleActividad";
import CalificacionesScreen from "../screen/CalificacionesScreen";
import EstadoCuenta from "../screen/EstadoCuenta";

import { AlumnoProvider } from "../context/AlumnoContext";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const COLOR_ACTIVO = "#356AE6";
const COLOR_INACTIVO = "#8B97AA";

// ==========================================
// AJUSTES
// ==========================================

function AjustesScreen({ navigation, onCerrarSesion }) {
  const confirmarCerrarSesion = () => {
    Alert.alert(
      "Cerrar sesión",
      "¿Estás seguro de que deseas cerrar sesión?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Cerrar sesión",
          style: "destructive",
          onPress: async () => {
            try {
              await onCerrarSesion();
            } catch (error) {
              Alert.alert("Error", "No se pudo cerrar la sesión.");
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.ajustesContainer}>
      <View style={styles.ajustesLogo}>
        <GraduationCap size={30} color="#FFFFFF" />
      </View>

      <Text style={styles.ajustesTitulo}>
        KarvaControl
      </Text>

      <Text style={styles.ajustesSubtitulo}>
        Portal para padres
      </Text>

      <Pressable
        style={styles.opcion}
        onPress={() =>
          navigation.getParent()?.navigate("EstadoCuenta")
        }
      >
        <View style={styles.iconoFinanzas}>
          <Wallet size={23} color={COLOR_ACTIVO} />
        </View>

        <View style={styles.opcionContenido}>
          <Text style={styles.opcionTitulo}>
            Finanzas y mensualidades
          </Text>

          <Text style={styles.opcionDescripcion}>
            Estado de cuenta, pagos y saldos
          </Text>
        </View>

        <ChevronRight size={20} color="#8B97AA" />
      </Pressable>

      <Pressable
        style={styles.cerrarSesion}
        onPress={confirmarCerrarSesion}
      >
        <LogOut size={20} color="#D32F2F" />

        <Text style={styles.cerrarTexto}>
          Cerrar sesión
        </Text>
      </Pressable>

      <Text style={styles.version}>
        Versión 1.0.0
      </Text>
    </View>
  );
}

// ==========================================
// NAVEGACIÓN INFERIOR
// ==========================================

function NavegacionInferior({ onCerrarSesion }) {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      initialRouteName="Inicio"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLOR_ACTIVO,
        tabBarInactiveTintColor: COLOR_INACTIVO,
        tabBarShowLabel: true,
        tabBarHideOnKeyboard: true,

        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#E8EDF5",
          borderTopWidth: 1,
          height: 62 + insets.bottom,
          paddingTop: 7,
          paddingBottom: Math.max(insets.bottom, 7),
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },

        tabBarIcon: ({ color, size }) => {
          const iconos = {
            Inicio: House,
            Historial: History,
            Avisos: Bell,
            Ajustes: Settings,
          };

          const Icono = iconos[route.name] || House;

          return <Icono size={size || 22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Inicio">
        {(props) => (
          <Inicio
            {...props}
            onCerrarSesion={onCerrarSesion}
          />
        )}
      </Tab.Screen>

      <Tab.Screen
        name="Historial"
        component={HistorialScreen}
      />

      <Tab.Screen
        name="Avisos"
        component={AvisosScreen}
      />

      <Tab.Screen name="Ajustes">
        {(props) => (
          <AjustesScreen
            {...props}
            onCerrarSesion={onCerrarSesion}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

// ==========================================
// PANTALLA DE CUENTA BLOQUEADA
// ==========================================

function CuentaBloqueada({
  onCerrarSesion,
  onVerificarAcceso,
}) {
  const confirmarCerrarSesion = () => {
    Alert.alert(
      "Cerrar sesión",
      "¿Deseas cerrar tu sesión?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Cerrar sesión",
          style: "destructive",
          onPress: onCerrarSesion,
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.bloqueoContainer}
      contentContainerStyle={styles.bloqueoContenido}
    >
      <View style={styles.bloqueoIcono}>
        <LockKeyhole size={38} color="#C62828" />
      </View>

      <Text style={styles.bloqueoTitulo}>
        Acceso temporalmente restringido
      </Text>

      <Text style={styles.bloqueoDescripcion}>
        Tu cuenta presenta una mensualidad pendiente.
        Puedes consultar tu estado de cuenta y,
        cuando regularices tu pago, verificar
        nuevamente el acceso.
      </Text>

      <View style={styles.bloqueoTarjeta}>
        <Text style={styles.bloqueoSubtitulo}>
          Información de tu cuenta
        </Text>

        <EstadoCuentaIntegrado />
      </View>

      <Pressable
        style={styles.botonVerificar}
        onPress={onVerificarAcceso}
      >
        <RefreshCw size={19} color="#FFFFFF" />

        <Text style={styles.botonVerificarTexto}>
          Ya realicé mi pago / Verificar acceso
        </Text>
      </Pressable>

      <Pressable
        style={styles.botonCerrarBloqueo}
        onPress={confirmarCerrarSesion}
      >
        <LogOut size={19} color="#D32F2F" />

        <Text style={styles.botonCerrarTexto}>
          Cerrar sesión
        </Text>
      </Pressable>
    </ScrollView>
  );
}

// Reutiliza EstadoCuenta sin necesitar navegación
// dentro de la pantalla restringida.
function EstadoCuentaIntegrado() {
  return (
    <View style={styles.estadoCuentaIntegrado}>
      <EstadoCuenta
        navigation={{
          goBack: () => {},
        }}
      />
    </View>
  );
}

// ==========================================
// NAVEGADOR PRINCIPAL
// ==========================================

export default function AppNavigator({
  usuario,
  onCerrarSesion,
  accesoCompleto = false,
  onVerificarAcceso,
}) {
  // Si está bloqueado, no montamos ninguna
  // pantalla de alumnos, historial o avisos.
  if (!accesoCompleto) {
    return (
      <CuentaBloqueada
        onCerrarSesion={onCerrarSesion}
        onVerificarAcceso={onVerificarAcceso}
      />
    );
  }

  return (
    <AlumnoProvider usuario={usuario}>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Principal"
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
            contentStyle: {
              backgroundColor: "#FFFFFF",
            },
          }}
        >
          <Stack.Screen name="Principal">
            {() => (
              <NavegacionInferior
                onCerrarSesion={onCerrarSesion}
              />
            )}
          </Stack.Screen>

          <Stack.Screen
            name="DetalleIndicador"
            component={DetalleIndicador}
          />

          <Stack.Screen
            name="SeleccionarAlumno"
            component={SeleccionarAlumno}
          />

          <Stack.Screen
            name="DetalleActividad"
            component={DetalleActividad}
          />

          <Stack.Screen
            name="Calificaciones"
            component={CalificacionesScreen}
          />

          <Stack.Screen
            name="EstadoCuenta"
            component={EstadoCuenta}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </AlumnoProvider>
  );
}

const styles = StyleSheet.create({
  ajustesContainer: {
    flex: 1,
    backgroundColor: "#F5F7FB",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 80,
  },

  ajustesLogo: {
    width: 70,
    height: 70,
    borderRadius: 20,
    backgroundColor: "#263F60",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  ajustesTitulo: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#172B4D",
  },

  ajustesSubtitulo: {
    fontSize: 13,
    color: "#8993A5",
    marginTop: 6,
  },

  opcion: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 16,
    marginTop: 35,
    gap: 12,
    elevation: 2,
  },

  iconoFinanzas: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: "#EDF3FF",
    alignItems: "center",
    justifyContent: "center",
  },

  opcionContenido: {
    flex: 1,
  },

  opcionTitulo: {
    fontSize: 15,
    fontWeight: "700",
    color: "#172B4D",
  },

  opcionDescripcion: {
    fontSize: 12,
    color: "#8993A5",
    marginTop: 5,
  },

  cerrarSesion: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    width: "100%",
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    marginTop: 18,
  },

  cerrarTexto: {
    color: "#D32F2F",
    fontSize: 15,
    fontWeight: "600",
  },

  version: {
    marginTop: 30,
    fontSize: 12,
    color: "#8993A5",
  },

  bloqueoContainer: {
    flex: 1,
    backgroundColor: "#F5F7FB",
  },

  bloqueoContenido: {
    padding: 22,
    paddingTop: 65,
    paddingBottom: 45,
    alignItems: "center",
  },

  bloqueoIcono: {
    width: 85,
    height: 85,
    borderRadius: 25,
    backgroundColor: "#FDE8E8",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },

  bloqueoTitulo: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#172B4D",
    textAlign: "center",
  },

  bloqueoDescripcion: {
    fontSize: 14,
    color: "#7B8798",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 14,
    marginBottom: 24,
  },

  bloqueoTarjeta: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
    marginBottom: 20,
  },

  bloqueoSubtitulo: {
    fontSize: 16,
    fontWeight: "700",
    color: "#172B4D",
    marginBottom: 12,
  },

  estadoCuentaIntegrado: {
    width: "100%",
    height: 420,
  },

  botonVerificar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLOR_ACTIVO,
    borderRadius: 14,
    padding: 16,
    gap: 10,
    width: "100%",
  },

  botonVerificarTexto: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },

  botonCerrarBloqueo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    marginTop: 14,
    gap: 10,
  },

  botonCerrarTexto: {
    color: "#D32F2F",
    fontWeight: "600",
  },
});
