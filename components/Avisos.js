
import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, } from "react-native";
import { Bell, ChevronLeft, ChevronRight, } from "lucide-react-native";

export default function Avisos({ avisos }) {

    const [avisoActual, setAvisoActual] = useState(0);
    const totalAvisos = avisos?.length ?? 0;

    const indiceSeguro =
        totalAvisos > 0
            ? avisoActual % totalAvisos
            : 0;
    const cambiarAviso = (direccion) => {
        if (totalAvisos === 0) return;

        setAvisoActual((actual) =>
            (actual + direccion + totalAvisos) % totalAvisos
        );
    };

    if (!avisos || avisos.length === 0) {
        return null;
    }

    return (
        <View style={styles.seccion}>

            <View style={styles.tituloSeccion}>
                <Bell size={19} color="#263F60" />

                <Text style={styles.titulo}>
                    Avisos
                </Text>
            </View>

            <View style={styles.aviso}>

                <Pressable
                    onPress={() => cambiarAviso(-1)}
                    hitSlop={10}
                >
                    <ChevronLeft size={36} color="#55B3E7" />
                </Pressable>

                <Text style={styles.texto}>
                    {avisos[indiceSeguro].mensaje}
                </Text>

                <Pressable
                    onPress={() => cambiarAviso(1)}
                    hitSlop={10}
                >
                    <ChevronRight size={36} color="#55B3E7" />
                </Pressable>

            </View>

            <View style={styles.paginacion}>
                {avisos.map((item, index) => (
                    <View
                        key={item.id}
                        style={[
                            styles.punto,
                            indiceSeguro === index && styles.puntoActivo,
                        ]}
                    />
                ))}
            </View>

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

    aviso: {
        backgroundColor: "#F3F5F7",
        borderRadius: 20,
        minHeight: 125,
        paddingHorizontal: 8,
        paddingVertical: 18,
        flexDirection: "row",
        alignItems: "center",
    },

    texto: {
        flex: 1,
        textAlign: "center",
        fontSize: 12,
        lineHeight: 19,
        color: "#333333",
        paddingHorizontal: 5,
    },

    paginacion: {
        flexDirection: "row",
        justifyContent: "center",
        gap: 6,
        marginTop: 10,
    },

    punto: {
        width: 6,
        height: 6,
        borderRadius: 5,
        backgroundColor: "#D5D5D5",
    },

    puntoActivo: {
        width: 17,
        backgroundColor: "#55B3E7",
    },

});
