import { NextFunction, Request, Response } from 'express';
import { MulterError } from 'multer';

type TErrorWithStatus = Error & { statusCode?: number };

const MULTER_MESSAGES: Partial<Record<MulterError['code'], string>> = {
  LIMIT_FILE_SIZE: 'Файл слишком большой: максимум 5 МБ',
  LIMIT_UNEXPECTED_FILE: 'Файл нужно передать в поле file',
};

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
  /* Ошибки загрузки файла (размер, лишние поля) — это ошибки клиента */
  if (err instanceof MulterError) {
    return res.status(400).send({ message: MULTER_MESSAGES[err.code] || err.message });
  }

  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'На сервере произошла ошибка' : err.message;

  return res.status(statusCode).send({ message });
};

export default errorHandler;
