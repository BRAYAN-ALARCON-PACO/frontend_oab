import type { UsuarioPublico } from "@/types/auth";

export type PerfilAdministrador = AdministradorPerfilCampos & {
  usuario: UsuarioPublico;
};

export type PerfilDocente = DocentePerfilCampos & {
  usuario: UsuarioPublico;
};

export type PerfilEstudiante = EstudiantePerfilCampos & {
  usuario: UsuarioPublico;
};

export type PerfilTutor = TutorPerfilCampos & {
  usuario: UsuarioPublico;
};

type AdministradorPerfilCampos = {
  idUsuarioAdministrador: number;
  cargo: string;
  descripcion: string | null;
};

type DocentePerfilCampos = {
  idUsuarioDocente: number;
  titulo: string;
  especialidad: string;
};

type EstudiantePerfilCampos = {
  idUsuarioEstudiante: number;
  fecNaci: string;
  direccion: string;
  rude: string;
};

type TutorPerfilCampos = {
  idUsuarioTutor: number;
  telefono: string;
  direccion: string;
  contactoAdicional: string | null;
};

export type ResetPasswordResponse = {
  message: string;
  passwordTemporal: string;
};

export type Supervisa = {
  idUsuarioEstudiante: number;
  idUsuarioTutor: number;
  parentesco: string;
  esPrincipal: boolean;
  estudiante?: UsuarioPublico;
  tutor?: UsuarioPublico;
};