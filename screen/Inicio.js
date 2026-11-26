import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    ActivityIndicator,
} from "react-native";

import { useAlumno } from "../context/AlumnoContext";
import { Users, Snowflake, ClipboardCheck, FileWarning, Trophy, MailWarning, CircleFadingArrowUp } from "lucide-react-native";
import { obtenerResumenAlumno } from "../services/resumenService";
import { obtenerAvisosAlumno } from "../services/avisosService";
import EncabezadoAlumno from "../components/EncabezadoAlumno";
import ResumenIndicadores from "../components/ResumenIndicadores";
import Avisos from "../components/Avisos";
import ListaActividades from "../components/ListaActividades";

import { obtenerHistorialAlumno } from "../services/historialService";
import { formatearActividad } from "../utils/formatearActividad";

export default function Inicio({
    navigation,
    onCerrarSesion,
}) {

    const {
        alumnoSeleccionado,
        cargandoAlumnos,
        errorAlumnos,
        cargarAlumnos,
    } = useAlumno();

    const [avisosReales, setAvisosReales] = useState([]);
    const [cargandoAvisos, setCargandoAvisos] = useState(false);
    const [errorAvisos, setErrorAvisos] = useState(null);

    useEffect(() => {
        let activo = true;

        async function cargarAvisos() {
            setAvisosReales([]);
            setErrorAvisos(null);

            if (!alumnoSeleccionado?.id) {
                setCargandoAvisos(false);
                return;
            }

            setCargandoAvisos(true);

            try {
                const datos = await obtenerAvisosAlumno(
                    alumnoSeleccionado.id
                );

                if (activo) {
                    setAvisosReales(datos);
                }
            } catch (error) {
                if (activo) {
                    setErrorAvisos(error.message);
                }
            } finally {
                if (activo) {
                    setCargandoAvisos(false);
                }
            }
        }

        cargarAvisos();

        return () => {
            activo = false;
        };
    }, [alumnoSeleccionado?.id]);

    const [resumen, setResumen] = useState(null);
    const [cargandoResumen, setCargandoResumen] = useState(false);
    const [errorResumen, setErrorResumen] = useState(null);

    useEffect(() => {
        let activo = true;

        async function cargarResumen() {
            setResumen(null);
            setErrorResumen(null);

            if (!alumnoSeleccionado?.id) {
                setCargandoResumen(false);
                return;
            }

            setCargandoResumen(true);

            try {
                const respuesta = await obtenerResumenAlumno(
                    alumnoSeleccionado.id
                );

                if (activo) {
                    setResumen(respuesta.indicadores);
                }
            } catch (error) {
                if (activo) {
                    setErrorResumen(error.message);
                }
            } finally {
                if (activo) {
                    setCargandoResumen(false);
                }
            }
        }

        cargarResumen();

        return () => {
            activo = false;
        };
    }, [alumnoSeleccionado?.id]);

    const indicadoresReales = [
        {
            id: 1,
            titulo: "Inasistencias",
            valor: resumen?.inasistencias ?? 0,
            color: "#F04416",
            icono: Snowflake,
        },
        {
            id: 2,
            titulo: "Tareas hoy",
            valor: resumen?.tareas_hoy ?? 0,
            color: "#3975D7",
            icono: ClipboardCheck,
        },
        {
            id: 3,
            titulo: "Reportes",
            valor: resumen?.reportes ?? 0,
            color: "#DF3942",
            icono: FileWarning,
        },
        {
            id: 4,
            titulo: "Citatorios",
            valor: resumen?.citatorios ?? 0,
            color: "#BDA99D",
            icono: MailWarning,
        },
        {
            id: 5,
            titulo: "Calificaciones",
            valor: "Ver",
            color: "#496994",
            icono: CircleFadingArrowUp,
        },
    ];

    const seleccionarIndicador = (item) => {

        if (item.titulo === "Calificaciones") {
            navigation.navigate("Calificaciones");
            return;
        }

        navigation.navigate("DetalleIndicador", {
            indicador: item,
        });
    };

    const [actividadesReales, setActividadesReales] = useState([]);
    const [cargandoActividades, setCargandoActividades] = useState(false);
    const [errorActividades, setErrorActividades] = useState(null);

    useEffect(() => {
        let activo = true;

        async function cargarActividades() {
            setActividadesReales([]);
            setErrorActividades(null);

            if (!alumnoSeleccionado?.id) {
                setCargandoActividades(false);
                return;
            }

            setCargandoActividades(true);

            try {
                const datos = await obtenerHistorialAlumno(
                    alumnoSeleccionado.id
                );

                if (activo) {
                    setActividadesReales(
                        datos.slice(0, 6).map(formatearActividad)
                    );
                }
            } catch (error) {
                if (activo) {
                    setErrorActividades(error.message);
                }
            } finally {
                if (activo) {
                    setCargandoActividades(false);
                }
            }
        }

        cargarActividades();

        return () => {
            activo = false;
        };
    }, [alumnoSeleccionado?.id]);

    if (cargandoAlumnos) {
        return (
            <SafeAreaView style={styles.safe}>
                <View style={styles.estadoCentro}>
                    <ActivityIndicator
                        size="large"
                        color="#356AE6"
                    />
                    <Text style={styles.mensajeEstado}>
                        Cargando información del alumno...
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    // Mostrar error de conexión
    if (errorAlumnos) {
        return (
            <SafeAreaView style={styles.safe}>
                <View style={styles.estadoCentro}>
                    <Text style={styles.tituloEstado}>
                        No pudimos cargar los alumnos
                    </Text>

                    <Text style={styles.mensajeEstado}>
                        {errorAlumnos}
                    </Text>

                    <TouchableOpacity
                        style={styles.botonReintentar}
                        onPress={cargarAlumnos}
                    >
                        <Text style={styles.textoBoton}>
                            Reintentar
                        </Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    if (!alumnoSeleccionado) {
        return (
            <SafeAreaView style={styles.safe}>
                <View style={styles.estadoCentro}>
                    <Text style={styles.tituloEstado}>
                        No hay alumnos registrados
                    </Text>

                    <Text style={styles.mensajeEstado}>
                        Tu cuenta todavía no tiene alumnos asociados.
                    </Text>
                    <TouchableOpacity
                        style={styles.botonCerrarSesion}
                        onPress={onCerrarSesion}
                    >
                        <Text style={styles.textoCerrarSesion}>
                            Cerrar sesión
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.botonReintentar}
                        onPress={cargarAlumnos}
                    >
                        <Text style={styles.textoBoton}>
                            Actualizar
                        </Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safe}>
            <ScrollView
                style={styles.container}
                showsVerticalScrollIndicator={false}
            >

                <EncabezadoAlumno
                    alumno={alumnoSeleccionado}
                />

                <TouchableOpacity
                    onPress={() =>
                        navigation.navigate("SeleccionarAlumno")
                    }
                    style={styles.botonCambiarAlumno}
                >
                    <Users size={17} color="#356AE6" />

                    <Text style={styles.textoCambiarAlumno}>
                        Cambiar alumno
                    </Text>
                </TouchableOpacity>

                {cargandoResumen ? (
                    <ActivityIndicator
                        size="small"
                        color="#356AE6"
                    />
                ) : errorResumen ? (
                    <Text style={{ color: "#D32F2F" }}>
                        No se pudo cargar el resumen: {errorResumen}
                    </Text>
                ) : resumen ? (
                    <ResumenIndicadores
                        indicadores={indicadoresReales}
                        onSeleccionar={seleccionarIndicador}
                    />
                ) : null}

                {cargandoAvisos ? (
                    <ActivityIndicator
                        size="small"
                        color="#356AE6"
                    />
                ) : errorAvisos ? (
                    <Text style={{ color: "#D32F2F", marginBottom: 20 }}>
                        No se pudieron cargar los avisos: {errorAvisos}
                    </Text>
                ) : (
                    <Avisos
                        key={alumnoSeleccionado.id}
                        avisos={avisosReales}
                    />
                )}

                {cargandoActividades ? (
                    <ActivityIndicator size="small" color="#356AE6" />
                ) : errorActividades ? (
                    <Text style={{ color: "#D32F2F" }}>
                        No se pudieron cargar las actividades: {errorActividades}
                    </Text>
                ) : (
                    <ListaActividades actividades={actividadesReales} />
                )}

                <Text style={styles.pie}>
                    KarvaControl · Información escolar
                </Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({

    safe: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },
    botonCerrarSesion: {
        backgroundColor: "#FEE2E2",
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 18,
        alignSelf: "flex-end",
        marginTop: 12,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: "#FECACA",
    },

    textoCerrarSesion: {
        color: "#DC2626",
        fontSize: 14,
        fontWeight: "bold",
        textAlign: "center",
    },
    container: {
        flex: 1,
        paddingHorizontal: 20,
    },

    estadoCentro: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 25,
    },

    tituloEstado: {
        fontSize: 19,
        fontWeight: "bold",
        color: "#172B4D",
        textAlign: "center",
        marginBottom: 10,
    },

    mensajeEstado: {
        fontSize: 14,
        color: "#657189",
        textAlign: "center",
        marginTop: 10,
        lineHeight: 21,
    },

    botonReintentar: {
        backgroundColor: "#356AE6",
        paddingHorizontal: 25,
        paddingVertical: 13,
        borderRadius: 12,
        marginTop: 22,
    },

    textoBoton: {
        color: "#FFFFFF",
        fontWeight: "bold",
    },

    botonCambiarAlumno: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-end",
        backgroundColor: "#EAF1FF",
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 12,
        marginHorizontal: 20,
        marginTop: 10,
        marginBottom: 10,
    },

    textoCambiarAlumno: {
        color: "#356AE6",
        fontWeight: "600",
        fontSize: 12,
        marginLeft: 7,
    },

    pie: {
        textAlign: "center",
        fontSize: 10,
        color: "#AAAAAA",
        marginTop: 15,
        marginBottom: 25,
    },

});
