import { API_ROUTES } from "@/constants/api";
import {
  estudianteSupervisadoSchema,
  listaEstudiantesSupervisadosSchema,
  type EstudianteSupervisado,
} from "@/schemas/tutor.schema";
import { api } from "./api";

export const tutorService = {
  async misEstudiantes(): Promise<EstudianteSupervisado[]> {
    const { data } = await api.get<unknown>(API_ROUTES.supervisa.misEstudiantes);
    return listaEstudiantesSupervisadosSchema.parse(data);
  },

  async estudiantePorId(idEstudiante: number): Promise<EstudianteSupervisado> {
    const { data } = await api.get<unknown>(
      API_ROUTES.supervisa.estudianteSupervisado(idEstudiante),
    );
    return estudianteSupervisadoSchema.parse(data);
  },
};