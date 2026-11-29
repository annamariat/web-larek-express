/** 401 — пользователь не авторизован или токен недействителен */
export default class UnauthorizedError extends Error {
  public statusCode: number;

  constructor(message = 'Необходима авторизация') {
    super(message);
    this.statusCode = 401;
  }
}
