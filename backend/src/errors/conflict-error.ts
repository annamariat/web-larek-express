/** 409 — нарушена уникальность, например товар с таким title уже есть */
export default class ConflictError extends Error {
  public statusCode: number;

  constructor(message = 'Такая запись уже существует') {
    super(message);
    this.statusCode = 409;
  }
}
