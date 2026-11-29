import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { errors } from 'celebrate';

import {
  DB_ADDRESS, ORIGIN_ALLOW, PORT, PUBLIC_DIR,
} from './config';
import routes from './routes';
import errorHandler from './middlewares/error-handler';
import { errorLogger, requestLogger } from './middlewares/logger';
import { startTempCleanup } from './utils/files';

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

const start = async () => {
  try {
    await mongoose.connect(DB_ADDRESS);
    startTempCleanup();
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Сервер запущен на порту ${PORT}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Не удалось подключиться к базе данных', error);
    process.exit(1);
  }
};

start();
