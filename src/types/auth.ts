import type { NombreRol } from "@/constants/roles";

export type { NombreRol };

export interface Rol {
  idRol: number;
  nombre: NombreRol | string;
  activo: boolean;
  descripcion: string | null;
  fechaCreacion: string;
}

export type CargoAdministrador = "DIRECCION" | "SECRETARIA";

export interface NivelPerfil {
  idNivel: number;
  nombre: string;
  turno: string;
}

export interface AdministradorPerfil {
  idUsuarioAdministrador: number;
  cargo: CargoAdministrador | string;
  descripcion: string | null;
  idNivel?: number | null;
  nivel?: NivelPerfil | null;
}

export interface DocentePerfil {
  idUsuarioDocente: number;
  titulo: string;
  especialidad: string;
}

export interface EstudiantePerfil {
  idUsuarioEstudiante: number;
  fecNaci: string;
  direccion: string;
  rude: string;
}

export interface TutorPerfil {
  idUsuarioTutor: number;
  telefono: string;
  direccion: string;
  contactoAdicional: string | null;
}

export interface PsicologoPerfil {
  idUsuarioPsicologo: number;
  especialidad: string;
}

export interface UsuarioPublico {
  idUsuario: number;
  nombre: string;
  paterno: string;
  materno: string | null;
  username: string;
  ci: string;
  cambioPswd: boolean;
  estado?: boolean;
  /** @deprecated usar estado */
  activo?: boolean;
  rol: Rol | null;
  administrador?: AdministradorPerfil;
  docente?: DocentePerfil;
  estudiante?: EstudiantePerfil;
  tutor?: TutorPerfil;
  psicologo?: PsicologoPerfil;
}

export interface AuthResponse {
  usuario: UsuarioPublico;
  accessToken?: string;
  refreshToken?: string;
}

export type CredencialesLogin = {
  username: string;
  password: string;
};

/** @deprecated Usar AuthResponse */
export type SesionAuth = AuthResponse;

export type CambiarPasswordPayload = {
  passwordActual: string;
  passwordNueva: string;
};