import winston from 'winston';
import expressWinston from 'express-winston';

/* Каждый запрос пишется в request.log, каждая ошибка — в error.log (формат JSON) */

export const requestLogger = expressWinston.logger({
  transports: [new winston.transports.File({ filename: 'request.log' })],
  format: winston.format.json(),
});

export const errorLogger = expressWinston.errorLogger({
  transports: [new winston.transports.File({ filename: 'error.log' })],
  format: winston.format.json(),
});
