import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { obtenerAlumnos } from "../services/alumnosServices";

const AlumnoContext = createContext();

export function AlumnoProvider({ children, usuario }) {
    const [alumnos, setAlumnos] = useState([]);
    const [alumnoSeleccionado, setAlumnoSeleccionado] = useState(null);
    const [cargandoAlumnos, setCargandoAlumnos] = useState(true);
    const [errorAlumnos, setErrorAlumnos] = useState(null);
    // Guardamos la selección por usuario
    const claveAlumno = `alumno_seleccionado_${usuario?.id}`;

    const cargarAlumnos = useCallback(async () => {
        if (!usuario?.id) {
            setAlumnos([]);
            setAlumnoSeleccionado(null);
            setCargandoAlumnos(false);
            return;
        }

        try {
            setCargandoAlumnos(true);
            setErrorAlumnos(null);

            const lista = await obtenerAlumnos();
            if (!Array.isArray(lista)) {
                throw new Error("La API no devolvió una lista de alumnos");
            }

            // Adaptar los datos de MySQL al diseño existente
            const alumnosFormateados = lista.map((alumno) => {
                const nombreCompleto = [
                    alumno.nombre,
                    alumno.apellido_paterno,
                    alumno.apellido_materno,
                ].filter(Boolean).join(" ");

                const iniciales = nombreCompleto
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((palabra) => palabra.charAt(0).toUpperCase())
                    .join("");

                return {
                    ...alumno,
                    nombreCompleto,
                    iniciales,
                    color: "#DDEAFF",
                    grado: alumno.grado ?? "",
                    grupo: alumno.grupo ?? "",
                };
            });

            setAlumnos(alumnosFormateados);

            const idGuardado = await AsyncStorage.getItem(claveAlumno);

            const seleccionado =
                alumnosFormateados.find(
                    (alumno) => String(alumno.id) === idGuardado
                ) || alumnosFormateados[0] || null;

            setAlumnoSeleccionado(seleccionado);

        } catch (error) {
            setErrorAlumnos(error.message);
            setAlumnos([]);
            setAlumnoSeleccionado(null);
        } finally {
            setCargandoAlumnos(false);
        }
    }, [usuario?.id, claveAlumno]);

    useEffect(() => {
        cargarAlumnos();
    }, [cargarAlumnos]);

    const seleccionarAlumno = async (alumno) => {
        setAlumnoSeleccionado(alumno);

        try {
            await AsyncStorage.setItem(
                claveAlumno,
                String(alumno.id)
            );
        } catch (error) {
            
        }
    };

    return (
        <AlumnoContext.Provider
            value={{
                alumnos,
                alumnoSeleccionado,
                seleccionarAlumno,
                cargandoAlumnos,
                errorAlumnos,
                cargarAlumnos,
            }}
        >
            {children}
        </AlumnoContext.Provider>
    );
}

export function useAlumno() {
    const context = useContext(AlumnoContext);

    if (!context) {
        throw new Error(
            "useAlumno debe utilizarse dentro de AlumnoProvider"
        );
    }

    return context;
}
