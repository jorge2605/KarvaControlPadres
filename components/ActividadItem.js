
import React from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
} from "react-native";

import {
    ChevronRight,
    ClipboardList,
} from "lucide-react-native";

export default function ActividadItem({ item, onPress }) {

    const Icon = item.icono || ClipboardList;

    // Identificar si la actividad es una tarea
    const esTarea =
        item.titulo?.toLowerCase() === "tarea";

    // Obtener el nombre de la materia
    const materia =
        item.detalle?.materia || item.materia || "";

    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.75}
            disabled={!onPress}
            accessibilityRole={onPress ? "button" : undefined}
        >
            <View style={styles.container}>

                {/* ICONO */}
                <View
                    style={[
                        styles.icono,
                        {
                            backgroundColor:
                                item.color || "#356AE6",
                        },
                    ]}
                >
                    <Icon size={19} color="#FFFFFF" />
                </View>

                {/* INFORMACIÓN DE LA ACTIVIDAD */}
                <View style={styles.informacion}>

                    <Text style={styles.titulo}>
                        {item.titulo}
                    </Text>

                    {esTarea && !!materia && (
                        <Text style={styles.materia}>
                            {materia}
                        </Text>
                    )}

                </View>

                {/* HORA */}
                <Text style={styles.hora}>
                    {item.hora}
                </Text>

                {/* FLECHA DE NAVEGACIÓN */}
                {onPress && (
                    <ChevronRight
                        size={17}
                        color="#A0AABA"
                    />
                )}

            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({

    container: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 51,
        paddingVertical: 5,
        gap: 12,
    },

    icono: {
        width: 34,
        height: 34,
        borderRadius: 9,
        alignItems: "center",
        justifyContent: "center",
    },

    informacion: {
        flex: 1,
    },

    titulo: {
        fontSize: 11,
        fontWeight: "600",
        color: "#333333",
    },

    materia: {
        fontSize: 11,
        fontWeight: "500",
        color: "#0077ff",
        marginTop: 4,
    },

    hora: {
        fontSize: 10,
        color: "#999999",
    },

});
