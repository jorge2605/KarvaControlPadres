import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Modal, Alert, } from "react-native";
import { MoreVertical, X, Home, Bell, History, UserRound, Settings, LogOut, GraduationCap, LogOutIcon, } from "lucide-react-native";

export default function MenuLateral({ navigation, onCerrarSesion }) {

  const [menuVisible, setMenuVisible] = useState(false);

  const opciones = [
    { titulo: "Inicio", icono: Home, ruta: "Inicio" },
    { titulo: "Avisos", icono: Bell, ruta: "Avisos" },
    { titulo: "Historial", icono: History, ruta: "Historial" },
    { titulo: "Mi alumno", icono: UserRound, ruta: "Inicio" },
    { titulo: "Configuración", icono: Settings, ruta: null },
  ];

  const seleccionarOpcion = (item) => {

    setMenuVisible(false);

    if (item.ruta) {
      navigation.navigate(item.ruta);
    } else {
      Alert.alert(
        "Configuración",
        "Esta sección se desarrollará posteriormente."
      );
    }
  };

  const confirmarCerrarSesion = () => {
    Alert.alert(
      "Cerrar sesión",
      "¿Estás seguro de que deseas cerrar sesión?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Cerrar sesión",
          style: "destructive",
          onPress: async () => {
            try {
              await onCerrarSesion();
            } catch (error) {
              Alert.alert(
                "Error",
                "No se pudo cerrar la sesión."
              );
            }
          },
        },
      ]
    );
  };

  return (
    <>

      <View style={styles.header}>

        <Pressable
          style={styles.botonMenu}
          onPress={() => setMenuVisible(true)}
        >
          <MoreVertical size={27} color="#26374D" />
        </Pressable>

        <View style={styles.logo}>
          <GraduationCap size={22} color="#FFFFFF" />
        </View>

        <View style={styles.headerTexto}>
          <Text style={styles.marca}>KarvaControl</Text>
          <Text style={styles.subtitulo}>Portal para padres</Text>
        </View>

        <Pressable
          style={styles.botonNotificacion}
          onPress={() => navigation.navigate("Avisos")}
        >
          <Bell size={21} color="#26374D" />
        </Pressable>

      </View>

      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >

        <View style={styles.modalContainer}>

          <Pressable
            style={styles.fondo}
            onPress={() => setMenuVisible(false)}
          />

          <View style={styles.menu}>

            <View style={styles.menuHeader}>

              <View style={styles.logoGrande}>
                <GraduationCap size={30} color="#FFFFFF" />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.menuMarca}>
                  KarvaControl
                </Text>

                <Text style={styles.menuSubtitulo}>
                  APLICACIÓN PARA PADRES
                </Text>
              </View>

              <Pressable
                onPress={() => setMenuVisible(false)}
              >
                <X size={24} color="#FFFFFF" />
              </Pressable>

            </View>

            <View style={styles.separador} />

            <Text style={styles.etiqueta}>
              MENÚ PRINCIPAL
            </Text>

            {opciones.map((item) => {

              const Icon = item.icono;

              return (
                <Pressable
                  key={item.titulo}
                  style={({ pressed }) => [
                    styles.opcion,
                    pressed && styles.opcionPresionada,
                  ]}
                  onPress={() => seleccionarOpcion(item)}
                >
                  <Icon size={21} color="#FFFFFF" />

                  <Text style={styles.opcionTexto}>
                    {item.titulo}
                  </Text>
                </Pressable>
              );

            })}

            <Pressable
              style={styles.botonCerrarSesion}
              onPress={confirmarCerrarSesion}
            >
              <LogOutIcon size={21} color="#D32F2F" />

              <Text style={styles.textoCerrarSesion}>
                Cerrar sesión
              </Text>
            </Pressable>

            <View style={styles.menuFooter}>
              <Text style={styles.footerTexto}>
                KarvaControl
              </Text>

              <Text style={styles.version}>
                Versión 1.0.0
              </Text>
            </View>

          </View>

        </View>

      </Modal>

    </>
  );
}

const styles = StyleSheet.create({

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 28,
    paddingVertical: 8,
  },

  botonCerrarSesion: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 18,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    marginTop: 20,
  },

  textoCerrarSesion: {
    fontSize: 15,
    fontWeight: "600",
    color: "#D32F2F",
  },

  botonMenu: {
    width: 40,
    height: 42,
    justifyContent: "center",
    alignItems: "center",
  },

  logo: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "#263F60",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 5,
  },

  headerTexto: {
    flex: 1,
    marginLeft: 10,
  },

  marca: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#26374D",
  },

  subtitulo: {
    fontSize: 11,
    color: "#929BA6",
    marginTop: 2,
  },

  botonNotificacion: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#F2F5F8",
    alignItems: "center",
    justifyContent: "center",
  },

  modalContainer: {
    flex: 1,
    flexDirection: "row",
  },

  fondo: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },

  menu: {
    width: "78%",
    maxWidth: 310,
    height: "100%",
    backgroundColor: "#263F60",
    paddingTop: 55,
    paddingHorizontal: 20,
    paddingBottom: 25,
  },

  menuHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
    gap: 12,
  },

  logoGrande: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#3E5F85",
    alignItems: "center",
    justifyContent: "center",
  },

  menuMarca: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "bold",
  },

  menuSubtitulo: {
    color: "#B9C8D9",
    fontSize: 9,
    marginTop: 4,
    letterSpacing: 1,
  },

  separador: {
    height: 1,
    backgroundColor: "#49617D",
    marginVertical: 20,
  },

  etiqueta: {
    color: "#AFC1D6",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 1,
    marginBottom: 15,
  },

  opcion: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 15,
  },

  opcionPresionada: {
    backgroundColor: "#3E5F85",
  },

  opcionTexto: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },

  cerrarTexto: {
    color: "#FFB5B5",
    fontSize: 14,
    fontWeight: "500",
  },

  menuFooter: {
    marginTop: "auto",
    alignItems: "center",
  },

  footerTexto: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 13,
  },

  version: {
    color: "#AFC1D6",
    fontSize: 10,
    marginTop: 5,
  },

});
