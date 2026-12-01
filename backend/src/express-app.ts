import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { errors } from 'celebrate';

import { ORIGIN_ALLOW, PUBLIC_DIR } from './config';
import routes from './routes';
import errorHandler from './middlewares/error-handler';
import { errorLogger, requestLogger } from './middlewares/logger';

/**
 * Express-приложение без запуска сервера и подключения к базе.
 * Вынесено отдельно, чтобы автотесты (supertest) могли отправлять в него запросы
 * без app.listen и без открытого порта.
 */
const app = express();

/* Фронтенд шлёт refresh-токен в куке, поэтому CORS разрешает конкретный адрес и credentials */
app.use(cors({ origin: ORIGIN_ALLOW, credentials: true }));
app.use(express.json());
app.use(cookieParser());

/* Картинки товаров раздаются из папки public: /images/Shell.png */
app.use(express.static(PUBLIC_DIR));

app.use(requestLogger); // до всех роутов
app.use(routes);
app.use(errorLogger); // после роутов, но до обработчиков ошибок

app.use(errors()); // ошибки валидации celebrate
app.use(errorHandler); // все остальные ошибки

export default app;
