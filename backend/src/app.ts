import path from 'path';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { errors } from 'celebrate';

import { DB_ADDRESS, PORT } from './config';
import routes from './routes';
import errorHandler from './middlewares/error-handler';
import { errorLogger, requestLogger } from './middlewares/logger';

const app = express();

app.use(cors());
app.use(express.json());

/* Картинки товаров раздаются из папки public: /images/Shell.png */
app.use(express.static(path.join(__dirname, 'public')));

app.use(requestLogger); // до всех роутов
app.use(routes);
app.use(errorLogger); // после роутов, но до обработчиков ошибок

app.use(errors()); // ошибки валидации celebrate
app.use(errorHandler); // все остальные ошибки

const start = async () => {
  try {
    await mongoose.connect(DB_ADDRESS);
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
