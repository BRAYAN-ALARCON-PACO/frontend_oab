import type { NombreRol } from "@/constants/roles";

export type { NombreRol };

export interface Rol {
  idRol: number;
  nombre: NombreRol | string;
  activo: boolean;
  descripcion: string | null;
  fechaCreacion: string;
}

export interface AdministradorPerfil {
  idUsuarioAdministrador: number;
  cargo: string;
  descripcion: string | null;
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

export interface UsuarioPublico {
  idUsuario: number;
  nombre: string;
  paterno: string;
  materno: string | null;
  username: string;
  ci: string;
  cambioPswd: boolean;
  rol: Rol | null;
  administrador?: AdministradorPerfil;
  docente?: DocentePerfil;
  estudiante?: EstudiantePerfil;
  tutor?: TutorPerfil;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  usuario: UsuarioPublico;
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