import { NextFunction, Request, Response } from 'express';

type TErrorWithStatus = Error & { statusCode?: number };

/**
 * Централизованный обработчик ошибок: все контроллеры передают ошибки сюда через next().
 * Клиент всегда получает ответ одного вида — { message }, без внутренних деталей.
 */
const errorHandler = (
  err: TErrorWithStatus,
  _req: Request,
  res: Response,
  // Express узнаёт обработчик ошибок по четырём аргументам, поэтому next обязателен
  _next: NextFunction,
) => {
  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'На сервере произошла ошибка' : err.message;

  res.status(statusCode).send({ message });
};

export default errorHandler;
