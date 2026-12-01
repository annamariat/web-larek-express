import mongoose from 'mongoose';

import { DB_ADDRESS, PORT } from './config';
import app from './express-app';
import { startTempCleanup } from './utils/files';

/* Точка входа: подключаемся к базе и запускаем сервер. Само приложение — в express-app.ts */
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
