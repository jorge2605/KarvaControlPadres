
import React from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
} from "react-native";

import {
    ArrowLeft,
    Check,
    GraduationCap,
    UserRound,
} from "lucide-react-native";

import { useAlumno } from "../context/AlumnoContext";

export default function SeleccionarAlumno({ navigation }) {
    const {
        alumnos,
        alumnoSeleccionado,
        seleccionarAlumno,
        cargandoAlumnos,
        errorAlumnos,
        cargarAlumnos,
    } = useAlumno();

    const cambiarAlumno = async (alumno) => {
        await seleccionarAlumno(alumno);
        navigation.navigate("Inicio");
    };

    if (cargandoAlumnos) {
        return (
            <View style={styles.estadoCentro}>
                <ActivityIndicator size="large" color="#356AE6" />
                <Text style={{ marginTop: 12 }}>
                    Cargando alumnos...
                </Text>
            </View>
        );
    }

    if (errorAlumnos) {
        return (
            <View style={styles.estadoCentro}>
                <Text style={{ color: "#D32F2F", marginBottom: 15 }}>
                    {errorAlumnos}
                </Text>

                <TouchableOpacity onPress={cargarAlumnos}>
                    <Text style={{ color: "#356AE6", fontWeight: "bold" }}>
                        Reintentar
                    </Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <ArrowLeft size={23} color="#172B4D" />
                </TouchableOpacity>

                <View>
                    <Text style={styles.headerTitle}>Mis alumnos</Text>
                    <Text style={styles.headerSubtitle}>
                        Selecciona al alumno que deseas consultar
                    </Text>
                </View>
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.infoBox}>
                    <GraduationCap size={25} color="#356AE6" />
                    <Text style={styles.infoText}>
                        Puedes cambiar de alumno en cualquier momento para consultar
                        su información escolar.
                    </Text>
                </View>

                <Text style={styles.sectionTitle}>
                    Alumnos registrados ({alumnos.length})
                    {alumnos.length === 0 && (
                        <Text style={{ color: "#657189", marginTop: 15 }}>
                            No tienes alumnos asociados a tu cuenta.
                        </Text>
                    )}
                </Text>

                {alumnos.map((alumno) => {
                    const seleccionado = alumnoSeleccionado?.id === alumno.id;

                    return (
                        <TouchableOpacity
                            key={alumno.id}
                            style={[
                                styles.alumnoCard,
                                seleccionado && styles.alumnoCardSelected,
                            ]}
                            onPress={() => cambiarAlumno(alumno)}
                            activeOpacity={0.8}
                        >
                            <View
                                style={[
                                    styles.avatar,
                                    { backgroundColor: alumno.color },
                                ]}
                            >
                                <Text style={styles.avatarText}>
                                    {alumno.iniciales}
                                </Text>
                            </View>

                            <View style={styles.alumnoInfo}>
                                <Text style={styles.alumnoNombre}>
                                    {alumno.nombreCompleto}
                                </Text>

                                <Text style={styles.alumnoGrado}>
                                    {alumno.grado} de primaria · Grupo {alumno.grupo}
                                </Text>

                                <Text style={styles.matricula}>
                                    Matrícula: {alumno.matricula}
                                </Text>

                                {seleccionado && (
                                    <Text style={styles.selectedText}>
                                        Alumno seleccionado
                                    </Text>
                                )}
                            </View>

                            <View
                                style={[
                                    styles.checkCircle,
                                    seleccionado && styles.checkCircleSelected,
                                ]}
                            >
                                {seleccionado ? (
                                    <Check size={18} color="#FFFFFF" />
                                ) : (
                                    <UserRound size={18} color="#8A94A6" />
                                )}
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F7FB",
    },
    estadoCentro: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F5F7FB",
        padding: 25,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 20,
        paddingTop: 55,
        paddingBottom: 22,
        gap: 15,
    },
    backButton: {
        width: 42,
        height: 42,
        borderRadius: 14,
        backgroundColor: "#F0F3F8",
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        fontSize: 21,
        fontWeight: "bold",
        color: "#172B4D",
    },
    headerSubtitle: {
        fontSize: 12,
        color: "#8993A5",
        marginTop: 4,
    },
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    infoBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#EAF1FF",
        padding: 16,
        borderRadius: 15,
        gap: 12,
        marginBottom: 25,
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        color: "#36547F",
        lineHeight: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#172B4D",
        marginBottom: 14,
    },
    alumnoCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 15,
        marginBottom: 13,
        borderWidth: 1,
        borderColor: "#E9EDF4",
    },
    alumnoCardSelected: {
        borderColor: "#356AE6",
        borderWidth: 2,
    },
    avatar: {
        width: 55,
        height: 55,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 13,
    },
    avatarText: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#263B63",
    },
    alumnoInfo: {
        flex: 1,
    },
    alumnoNombre: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#172B4D",
        marginBottom: 5,
    },
    alumnoGrado: {
        fontSize: 12,
        color: "#657189",
    },
    matricula: {
        fontSize: 11,
        color: "#929BAD",
        marginTop: 5,
    },
    selectedText: {
        color: "#356AE6",
        fontWeight: "bold",
        fontSize: 11,
        marginTop: 7,
    },
    checkCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#F0F2F6",
        alignItems: "center",
        justifyContent: "center",
        marginLeft: 8,
    },
    checkCircleSelected: {
        backgroundColor: "#356AE6",
    },
});
