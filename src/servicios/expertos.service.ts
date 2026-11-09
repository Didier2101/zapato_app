export class ErrorApi extends Error {
  constructor(
    mensaje: string,
    public readonly estadoHttp?: number,
  ) {
    super(mensaje);
    this.name = "ErrorApi";
  }
}
