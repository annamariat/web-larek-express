/** 403 — пользователь вошёл, но у него нет прав на это действие */
export default class ForbiddenError extends Error {
  public statusCode: number;

  constructor(message = 'Недостаточно прав') {
    super(message);
    this.statusCode = 403;
  }
}
