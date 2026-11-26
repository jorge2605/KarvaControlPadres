import React, {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    Pressable,
    RefreshControl,
} from "react-native";

import {
    Wallet,
    CalendarDays,
    CircleCheck,
    AlertCircle,
    RefreshCw,
    ArrowLeft,
} from "lucide-react-native";

import { obtenerMiEstadoCuenta } from "../services/finanzasServices.js";

const AZUL = "#356AE6";

function formatoDinero(valor) {
    const numero = Number(valor ?? 0);

    return `$${numero.toLocaleString("es-MX", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

function formatoPeriodo(periodo) {
    if (!periodo) return "Sin periodo";

    const [anio, mes] = periodo.split("-");

    const fecha = new Date(
        Number(anio),
        Number(mes) - 1,
        1
    );

    return fecha.toLocaleDateString("es-MX", {
        month: "long",
        year: "numeric",
    });
}

export default function EstadoCuenta({ navigation }) {
    const [datos, setDatos] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [actualizando, setActualizando] = useState(false);
    const [error, setError] = useState("");

    const cargarDatos = useCallback(async (refrescar = false) => {
        try {
            if (refrescar) {
                setActualizando(true);
            } else {
                setCargando(true);
            }

            setError("");

            const respuesta = await obtenerMiEstadoCuenta();

            setDatos(respuesta);
        } catch (err) {
            setError(
                err.message || "No se pudo consultar Finanzas"
            );
        } finally {
            setCargando(false);
            setActualizando(false);
        }
    }, []);

    useEffect(() => {
        cargarDatos();
    }, [cargarDatos]);

    const cuentas = datos?.cuentas || [];

    if (cargando && !datos) {
        return (
            <View style={styles.centrado}>
                <ActivityIndicator size="large" color={AZUL} />
                <Text style={styles.mensaje}>
                    Consultando estado de cuenta...
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.contenedor}>
            <View style={styles.encabezado}>
                <Pressable
                    style={styles.botonVolver}
                    onPress={() => navigation.goBack()}
                >
                    <ArrowLeft size={23} color="#172B4D" />
                </Pressable>

                <Text style={styles.titulo}>
                    Finanzas y mensualidades
                </Text>
            </View>

            <ScrollView
                contentContainerStyle={styles.contenido}
                refreshControl={
                    <RefreshControl
                        refreshing={actualizando}
                        onRefresh={() => cargarDatos(true)}
                    />
                }
            >
                {error ? (
                    <View style={styles.error}>
                        <AlertCircle size={20} color="#C62828" />
                        <Text style={styles.textoError}>{error}</Text>

                        <Pressable onPress={() => cargarDatos(true)}>
                            <RefreshCw size={20} color={AZUL} />
                        </Pressable>
                    </View>
                ) : null}

                {cuentas.length === 0 ? (
                    <View style={styles.tarjeta}>
                        <Text style={styles.sinDatos}>
                            No hay suscripciones financieras disponibles.
                        </Text>
                    </View>
                ) : (
                    cuentas.map((cuenta) => {
                        const bloqueada = cuenta.estado === "BLOQUEADA";

                        return (
                            <View
                                key={String(cuenta.suscripcion_id)}
                                style={styles.tarjeta}
                            >
                                <View style={styles.filaTitulo}>
                                    <Wallet size={25} color={AZUL} />

                                    <Text style={styles.tituloTarjeta}>
                                        Escuela {cuenta.escuela_id}
                                    </Text>
                                </View>

                                <View
                                    style={[
                                        styles.estado,
                                        bloqueada
                                            ? styles.estadoBloqueado
                                            : cuenta.estado === "EN_GRACIA"
                                                ? styles.estadoGracia
                                                : styles.estadoActivo,
                                    ]}
                                >
                                    {bloqueada ? (
                                        <AlertCircle size={17} color="#C62828" />
                                    ) : (
                                        <CircleCheck size={17} color="#23845C" />
                                    )}

                                    <Text style={styles.textoEstado}>
                                        {cuenta.estado}
                                    </Text>
                                </View>

                                <View style={styles.fila}>
                                    <Text style={styles.etiqueta}>Mensualidad</Text>
                                    <Text style={styles.valor}>
                                        {formatoDinero(cuenta.mensualidad)}
                                    </Text>
                                </View>

                                <View style={styles.fila}>
                                    <Text style={styles.etiqueta}>Saldo pendiente</Text>
                                    <Text style={styles.valor}>
                                        {formatoDinero(cuenta.saldo_pendiente)}
                                    </Text>
                                </View>

                                <View style={styles.fila}>
                                    <Text style={styles.etiqueta}>Saldo a favor</Text>
                                    <Text style={styles.valorVerde}>
                                        {formatoDinero(cuenta.saldo_a_favor)}
                                    </Text>
                                </View>

                                {cuenta.vencimiento_pendiente ? (
                                    <View style={styles.fila}>
                                        <Text style={styles.etiqueta}>
                                            Vencimiento pendiente
                                        </Text>
                                        <Text style={styles.valor}>
                                            {cuenta.vencimiento_pendiente}
                                        </Text>
                                    </View>
                                ) : null}

                                <View style={styles.separador} />

                                <View style={styles.filaTitulo}>
                                    <CalendarDays size={20} color="#172B4D" />

                                    <Text style={styles.subtitulo}>
                                        Mensualidades
                                    </Text>
                                </View>

                                {(cuenta.cargos || []).length === 0 ? (
                                    <Text style={styles.sinDatos}>
                                        No hay mensualidades registradas.
                                    </Text>
                                ) : (
                                    cuenta.cargos.map((cargo) => {
                                        const pendiente = Math.max(
                                            0,
                                            Number(cargo.importe) -
                                            Number(cargo.abonado)
                                        );

                                        return (
                                            <View
                                                key={String(cargo.id)}
                                                style={styles.cargo}
                                            >
                                                <View>
                                                    <Text style={styles.periodo}>
                                                        {formatoPeriodo(cargo.periodo)}
                                                    </Text>

                                                    <Text style={styles.detalleCargo}>
                                                        Abonado: {formatoDinero(cargo.abonado)}
                                                    </Text>
                                                </View>

                                                <View style={styles.cargoDerecha}>
                                                    <Text style={styles.valor}>
                                                        {formatoDinero(cargo.importe)}
                                                    </Text>

                                                    <Text
                                                        style={
                                                            pendiente > 0
                                                                ? styles.pendiente
                                                                : styles.pagado
                                                        }
                                                    >
                                                        {pendiente > 0
                                                            ? `Pendiente ${formatoDinero(pendiente)}`
                                                            : "Pagado"}
                                                    </Text>
                                                </View>
                                            </View>
                                        );
                                    })
                                )}
                            </View>
                        );
                    })
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    contenedor: {
        flex: 1,
        backgroundColor: "#F5F7FB",
    },

    centrado: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#F5F7FB",
    },

    mensaje: {
        marginTop: 14,
        color: "#8993A5",
    },

    encabezado: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 18,
        paddingVertical: 18,
        gap: 15,
    },

    botonVolver: {
        padding: 5,
    },

    titulo: {
        fontSize: 18,
        fontWeight: "700",
        color: "#172B4D",
        flex: 1,
    },

    contenido: {
        padding: 18,
        paddingBottom: 35,
    },

    tarjeta: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 20,
        marginBottom: 18,
        elevation: 2,
    },

    filaTitulo: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 15,
    },

    tituloTarjeta: {
        fontSize: 18,
        fontWeight: "700",
        color: "#172B4D",
    },

    estado: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 20,
        gap: 7,
        marginBottom: 20,
    },

    estadoActivo: {
        backgroundColor: "#E5F6ED",
    },

    estadoGracia: {
        backgroundColor: "#FFF3D6",
    },

    estadoBloqueado: {
        backgroundColor: "#FDE8E8",
    },

    textoEstado: {
        fontWeight: "700",
        fontSize: 12,
        color: "#172B4D",
    },

    fila: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 14,
        gap: 12,
    },

    etiqueta: {
        color: "#7B8798",
        fontSize: 13,
        flex: 1,
    },

    valor: {
        color: "#172B4D",
        fontSize: 14,
        fontWeight: "700",
    },

    valorVerde: {
        color: "#23845C",
        fontSize: 14,
        fontWeight: "700",
    },

    separador: {
        height: 1,
        backgroundColor: "#E8EDF5",
        marginVertical: 20,
    },

    subtitulo: {
        fontSize: 16,
        fontWeight: "700",
        color: "#172B4D",
    },

    cargo: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 13,
        borderBottomWidth: 1,
        borderBottomColor: "#F0F2F6",
        gap: 10,
    },

    periodo: {
        fontSize: 14,
        fontWeight: "600",
        color: "#172B4D",
        textTransform: "capitalize",
    },

    detalleCargo: {
        fontSize: 12,
        color: "#8993A5",
        marginTop: 5,
    },

    cargoDerecha: {
        alignItems: "flex-end",
        flexShrink: 1,
    },

    pagado: {
        fontSize: 12,
        color: "#23845C",
        marginTop: 5,
    },

    pendiente: {
        fontSize: 12,
        color: "#C62828",
        marginTop: 5,
    },

    sinDatos: {
        color: "#8993A5",
        fontSize: 14,
        textAlign: "center",
        paddingVertical: 15,
    },

    error: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FDE8E8",
        borderRadius: 12,
        padding: 14,
        marginBottom: 18,
        gap: 10,
    },

    textoError: {
        color: "#C62828",
        fontSize: 13,
        flex: 1,
    },
});
