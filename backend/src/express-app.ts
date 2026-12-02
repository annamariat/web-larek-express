import path from 'path';
import express, { Router } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { errors } from 'celebrate';

import {
  API_PREFIX, FRONTEND_DIR, IS_PRODUCTION, ORIGIN_ALLOW, PUBLIC_DIR,
} from './config';
import routes from './routes';
import errorHandler from './middlewares/error-handler';
import { errorLogger, requestLogger } from './middlewares/logger';

/**
 * Express-приложение без запуска сервера и подключения к базе.
 * Вынесено отдельно, чтобы автотесты (supertest) могли отправлять в него запросы
 * без app.listen и без открытого порта.
 */
const app = express();

/* На Render запрос приходит через прокси. Без этого все посетители выглядели бы
   для лимита попыток как один IP — адрес прокси */
if (IS_PRODUCTION) app.set('trust proxy', 1);

/* Заголовки безопасности: запрет встраивать сайт в чужой iframe, запрет угадывать тип файла и др.
   Картинки товаров разрешено грузить с другого адреса: локально фронтенд на :5173, API на :3000 */
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

/* Фронтенд шлёт refresh-токен в куке, поэтому CORS разрешает конкретный адрес и credentials */
app.use(cors({ origin: ORIGIN_ALLOW, credentials: true }));
app.use(express.json());
app.use(cookieParser());

/* API: картинки, логи запросов и роуты. Локально — в корне, на демо — под /api */
const api = Router();
api.use(express.static(PUBLIC_DIR)); // картинки товаров: /images/Shell.png
api.use(requestLogger); // до всех роутов
api.use(routes);
app.use(API_PREFIX || '/', api);

/* Демо: собранный фронтенд. Любой другой адрес (/admin, /basket) отдаёт index.html,
   а дальше страницу выбирает React Router */
if (FRONTEND_DIR) {
  app.use(express.static(FRONTEND_DIR));
  app.get('*', (_req, res) => res.sendFile(path.join(FRONTEND_DIR, 'index.html')));
}

app.use(errorLogger); // после роутов, но до обработчиков ошибок

app.use(errors()); // ошибки валидации celebrate
app.use(errorHandler); // все остальные ошибки

export default app;
