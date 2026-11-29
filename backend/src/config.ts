import dotenv from 'dotenv';

dotenv.config();

/* Все настройки берутся из переменных окружения (.env), а здесь — значения по умолчанию */
export const PORT = Number(process.env.PORT) || 3000;
export const DB_ADDRESS = process.env.DB_ADDRESS || 'mongodb://127.0.0.1:27017/weblarek';
export const ORIGIN_ALLOW = process.env.ORIGIN_ALLOW || 'http://localhost:5173';
