import React, { useEffect, useMemo, useState } from "react";

import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator
} from "react-native";

import { Clock, CalendarDays, Filter } from "lucide-react-native";

import MenuLateral from "../components/MenuLateral";
import ActividadItem from "../components/ActividadItem";

import { useAlumno } from "../context/AlumnoContext";
import { obtenerHistorialAlumno } from "../services/historialService";
import { formatearActividad } from "../utils/formatearActividad";


// Opciones de fechas
const filtrosFecha = [
    { id: "hoy", nombre: "Hoy" },
    { id: "7dias", nombre: "Últimos 7 días" },
    { id: "30dias", nombre: "Últimos 30 días" },
    { id: "todos", nombre: "Todos" },
];

// Tipos de eventos
const tiposEvento = [
    "Todos",
    "Entrada",
    "Salida",
    "Tarea",
    "Reporte",
    "Citatorio",
    "Inasistencia",
    "Retardo",
];

// Convierte una fecha YYYY-MM-DD a una fecha local
const convertirFecha = (fecha) => {
    const [anio, mes, dia] = fecha.split("-").map(Number);
    return new Date(anio, mes - 1, dia);
};

// Formatea una fecha para mostrarla
const formatearFecha = (fecha) => {
    return convertirFecha(fecha).toLocaleDateString("es-MX", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};

export default function HistorialScreen({ navigation }) {
    const { alumnoSeleccionado } = useAlumno();

    const [actividades, setActividades] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(null);

    const [filtroFecha, setFiltroFecha] = useState("todos");
    const [filtroTipo, setFiltroTipo] = useState("Todos");

    useEffect(() => {
        let activo = true;

        async function cargarHistorial() {
            setActividades([]);
            setError(null);

            if (!alumnoSeleccionado?.id) {
                setCargando(false);
                return;
            }

            setCargando(true);

            try {
                const datos = await obtenerHistorialAlumno(
                    alumnoSeleccionado.id
                );

                if (activo) {
                    setActividades(datos.map(formatearActividad));
                }
            } catch (err) {
                if (activo) {
                    setError(err.message);
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        cargarHistorial();

        return () => {
            activo = false;
        };
    }, [alumnoSeleccionado?.id]);

    const actividadesFiltradas = useMemo(() => {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        return actividades.filter((actividad) => {
            if (!actividad.fecha) return false;

            const fechaActividad = convertirFecha(actividad.fecha);

            // Filtro por fecha
            let coincideFecha = true;

            if (filtroFecha === "hoy") {
                coincideFecha =
                    fechaActividad.getTime() === hoy.getTime();
            }

            if (filtroFecha === "7dias") {
                const inicio = new Date(hoy);
                inicio.setDate(hoy.getDate() - 6);

                coincideFecha =
                    fechaActividad >= inicio && fechaActividad <= hoy;
            }

            if (filtroFecha === "30dias") {
                const inicio = new Date(hoy);
                inicio.setDate(hoy.getDate() - 29);

                coincideFecha =
                    fechaActividad >= inicio && fechaActividad <= hoy;
            }

            // Filtro por tipo de evento
            const coincideTipo =
                filtroTipo === "Todos" ||
                actividad.titulo.toLowerCase() === filtroTipo.toLowerCase();

            return coincideFecha && coincideTipo;
        });
    }, [actividades, filtroFecha, filtroTipo]);

    // Ordenar del evento más reciente al más antiguo
    const actividadesOrdenadas = [...actividadesFiltradas].sort(
        (a, b) => {
            const fechaA = `${a.fecha} ${a.hora}`;
            const fechaB = `${b.fecha} ${b.hora}`;

            return fechaB.localeCompare(fechaA);
        }
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerText}>
                    <Text style={styles.title}>Historial</Text>
                    <Text style={styles.subtitle}>
                        Consulta la actividad escolar
                    </Text>
                </View>

                <Clock size={25} color="#356AE6" />
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.content}
            >
                {/* FILTRO POR FECHA */}
                <View style={styles.sectionHeader}>
                    <CalendarDays size={19} color="#356AE6" />
                    <Text style={styles.sectionTitle}>
                        Filtrar por fecha
                    </Text>
                </View>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.horizontalScroll}
                >
                    {filtrosFecha.map((filtro) => {
                        const seleccionado = filtroFecha === filtro.id;

                        return (
                            <TouchableOpacity
                                key={filtro.id}
                                onPress={() => setFiltroFecha(filtro.id)}
                                style={[
                                    styles.filterButton,
                                    seleccionado && styles.filterButtonActive,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.filterText,
                                        seleccionado && styles.filterTextActive,
                                    ]}
                                >
                                    {filtro.nombre}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                {/* FILTRO POR TIPO */}
                <View style={[styles.sectionHeader, { marginTop: 25 }]}>
                    <Filter size={19} color="#356AE6" />
                    <Text style={styles.sectionTitle}>
                        Tipo de evento
                    </Text>
                </View>

                <View style={styles.typesContainer}>
                    {tiposEvento.map((tipo) => {
                        const seleccionado = filtroTipo === tipo;

                        return (
                            <TouchableOpacity
                                key={tipo}
                                onPress={() => setFiltroTipo(tipo)}
                                style={[
                                    styles.typeButton,
                                    seleccionado && styles.typeButtonActive,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.typeText,
                                        seleccionado && styles.typeTextActive,
                                    ]}
                                >
                                    {tipo}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* RESULTADOS */}
                <View style={styles.resultsHeader}>
                    <Text style={styles.resultsTitle}>
                        Actividades encontradas
                    </Text>

                    <View style={styles.counter}>
                        <Text style={styles.counterText}>
                            {actividadesOrdenadas.length}
                        </Text>
                    </View>
                </View>

                {cargando ? (
                    <ActivityIndicator
                        size="large"
                        color="#356AE6"
                        style={{ marginTop: 30 }}
                    />
                ) : error ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyTitle}>
                            No se pudo cargar el historial
                        </Text>
                        <Text style={styles.emptyText}>
                            {error}
                        </Text>
                    </View>
                ) : actividadesOrdenadas.length > 0 ? (
                    actividadesOrdenadas.map((item) => (
                        <View
                            key={item.id}
                            style={styles.activityContainer}
                        >
                            <Text style={styles.activityDate}>
                                {formatearFecha(item.fecha)}
                            </Text>

                            <ActividadItem
                                item={item}
                                onPress={() =>
                                    navigation.navigate("DetalleActividad", {
                                        titulo: item.titulo,
                                        fecha: item.fecha,
                                        hora: item.hora,
                                        color: item.color,
                                        descripcion: item.descripcion,
                                        detalle: item.detalle || {},
                                        registro_id: item.registro_id,
                                    })
                                }
                            />
                        </View>
                    ))
                ) : (
                    <View style={styles.emptyContainer}>
                        <CalendarDays size={40} color="#AAB4C5" />

                        <Text style={styles.emptyTitle}>
                            No hay actividades
                        </Text>

                        <Text style={styles.emptyText}>
                            No encontramos eventos con los filtros seleccionados.
                        </Text>

                        <TouchableOpacity
                            onPress={() => {
                                setFiltroFecha("todos");
                                setFiltroTipo("Todos");
                            }}
                            style={styles.resetButton}
                        >
                            <Text style={styles.resetButtonText}>
                                Limpiar filtros
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F7FB",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingTop: 55,
        paddingBottom: 20,
        backgroundColor: "#FFFFFF",
    },
    headerText: {
        flex: 1,
        marginLeft: 12,
    },
    title: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#172B4D",
    },
    subtitle: {
        fontSize: 12,
        color: "#8993A5",
        marginTop: 3,
    },
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 9,
        marginBottom: 13,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#172B4D",
    },
    horizontalScroll: {
        flexGrow: 0,
    },
    filterButton: {
        paddingHorizontal: 16,
        paddingVertical: 11,
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        marginRight: 9,
        borderWidth: 1,
        borderColor: "#E8ECF3",
    },
    filterButtonActive: {
        backgroundColor: "#356AE6",
        borderColor: "#356AE6",
    },
    filterText: {
        fontSize: 12,
        color: "#657189",
        fontWeight: "600",
    },
    filterTextActive: {
        color: "#FFFFFF",
    },
    typesContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    typeButton: {
        paddingHorizontal: 13,
        paddingVertical: 9,
        borderRadius: 20,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E8ECF3",
    },
    typeButtonActive: {
        backgroundColor: "#EAF1FF",
        borderColor: "#356AE6",
    },
    typeText: {
        fontSize: 11,
        color: "#657189",
        fontWeight: "600",
    },
    typeTextActive: {
        color: "#356AE6",
    },
    resultsHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 28,
        marginBottom: 15,
    },
    resultsTitle: {
        flex: 1,
        fontSize: 16,
        fontWeight: "bold",
        color: "#172B4D",
    },
    counter: {
        minWidth: 30,
        height: 30,
        paddingHorizontal: 8,
        borderRadius: 15,
        backgroundColor: "#EAF1FF",
        alignItems: "center",
        justifyContent: "center",
    },
    counterText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#356AE6",
    },
    activityContainer: {
        marginBottom: 13,
    },
    activityDate: {
        fontSize: 11,
        color: "#8993A5",
        fontWeight: "600",
        marginBottom: 7,
        marginLeft: 4,
        textTransform: "capitalize",
    },
    emptyContainer: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 30,
        alignItems: "center",
        marginTop: 10,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#172B4D",
        marginTop: 13,
    },
    emptyText: {
        fontSize: 12,
        color: "#8993A5",
        textAlign: "center",
        lineHeight: 19,
        marginTop: 7,
    },
    resetButton: {
        backgroundColor: "#356AE6",
        paddingHorizontal: 18,
        paddingVertical: 11,
        borderRadius: 12,
        marginTop: 18,
    },
    resetButtonText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "bold",
    },
});
