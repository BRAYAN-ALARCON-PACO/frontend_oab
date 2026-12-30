import { API_ROUTES } from "@/constants/api";
import { supervisaListSchema } from "@/schemas/supervisa.schema";
import type { Supervisa } from "@/types/usuario";
import { api } from "./api";

export type CrearSupervisaPayload = {
  idUsuarioEstudiante: number;
  idUsuarioTutor: number;
  parentesco: string;
  esPrincipal?: boolean;
};

export type ActualizarSupervisaPayload = {
  parentesco?: string;
  esPrincipal?: boolean;
};

export const supervisaService = {
  listar() {
    return api
      .get<Supervisa[]>(API_ROUTES.supervisa.list)
      .then((r) => supervisaListSchema.parse(r.data) as Supervisa[]);
  },

  listarPorEstudiante(idEstudiante: number) {
    return api
      .get<Supervisa[]>(API_ROUTES.supervisa.byEstudiante(idEstudiante))
      .then((r) => r.data);
  },

  listarPorTutor(idTutor: number) {
    return api
      .get<Supervisa[]>(API_ROUTES.supervisa.byTutor(idTutor))
      .then((r) => r.data);
  },

  crear(payload: CrearSupervisaPayload) {
    return api.post<Supervisa>(API_ROUTES.supervisa.list, payload).then((r) => r.data);
  },

  actualizar(
    idEstudiante: number,
    idTutor: number,
    payload: ActualizarSupervisaPayload,
  ) {
    return api
      .patch<Supervisa>(
        API_ROUTES.supervisa.pair(idEstudiante, idTutor),
        payload,
      )
      .then((r) => r.data);
  },

  eliminar(idEstudiante: number, idTutor: number) {
    return api
      .delete(API_ROUTES.supervisa.pair(idEstudiante, idTutor))
      .then((r) => r.data);
  },
};