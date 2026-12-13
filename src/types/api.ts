export type MensajeApi = {
  message: string;
};

export type ErrorApi = {
  statusCode: number;
  message: string | string[];
  error?: string;
};
