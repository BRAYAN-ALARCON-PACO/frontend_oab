export type ComunicadoPublico = {
  idComunicado: number;
  titulo: string;
  fechaEvento: string;
  horaEvento: string;
  descripcion: string;
  idUsuarioDocente: number;
  idMateria: number;
  idGrado: number;
  idParalelo: number;
  docente?: {
    idUsuario: number;
    nombre: string;
    paterno: string;
    materno: string;
  };
  materia?: { idMateria: number; nombre: string };
  paralelo?: {
    idParalelo: number;
    nombre: string;
    grado?: { idGrado: number; nombre: string };
  };
};