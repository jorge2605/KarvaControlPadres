
import {
  LogIn,
  LogOut,
  AlertCircle,
  FileText,
  BookOpen,
  CalendarX,
  Clock,
} from "lucide-react-native";

const estilosActividad = {
  Entrada: {
    icono: LogIn,
    color: "#22A06B",
  },
  Salida: {
    icono: LogOut,
    color: "#22A06B",
  },
  Reporte: {
    icono: AlertCircle,
    color: "#E45858",
  },
  Citatorio: {
    icono: FileText,
    color: "#E59A32",
  },
  Tarea: {
    icono: BookOpen,
    color: "#3978D6",
  },
  Inasistencia: {
    icono: CalendarX,
    color: "#D94C4C",
  },
  Retardo: {
    icono: Clock,
    color: "#E59A32",
  },
};

export function formatearActividad(actividad) {
  const estilo = estilosActividad[actividad.titulo] || {
    icono: Clock,
    color: "#8993A5",
  };

  return {
    ...actividad,
    icono: estilo.icono,
    color: estilo.color,
  };
}
