export type NivelResumen = {
  idNivel: number;
  nombre: string;
  turno: string;
  autoridad: string;
  idUsuarioAdministrador: number;
};

export type AnuncioPublico = {
  idAnuncio: number;
  fecha: string;
  titulo: string;
  hora: string;
  descripcion: string;
  urlImagen: string | null;
  idUsuarioAdministrador: number;
  idNivel: number;
  nivel?: NivelResumen;
};