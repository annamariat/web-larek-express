import path from 'path';
import dotenv from 'dotenv';
import ms from 'ms';
import { CookieOptions } from 'express';

dotenv.config();

/* Все настройки берутся из переменных окружения (.env), а здесь — значения по умолчанию */
export const PORT = Number(process.env.PORT) || 3000;
export const DB_ADDRESS = process.env.DB_ADDRESS || 'mongodb://127.0.0.1:27017/weblarek';
export const ORIGIN_ALLOW = process.env.ORIGIN_ALLOW || 'http://localhost:5173';
export const IS_PRODUCTION = process.env.NODE_ENV === 'production';

/* Демо в интернете: сервер раздаёт и API, и собранный фронтенд с одного адреса.
   API тогда живёт под /api, потому что адреса фронтенда (/product/:id) совпадают с API.
   Локально обе переменные пустые, и всё работает как раньше: API в корне, фронтенд на Vite */
export const API_PREFIX = process.env.API_PREFIX || '';
export const FRONTEND_DIR = process.env.FRONTEND_DIR ? path.resolve(process.env.FRONTEND_DIR) : '';

/* Файлы: постоянная папка раздаётся клиенту, во временную попадают свежие загрузки */
export const PUBLIC_DIR = path.join(__dirname, 'public');
export const UPLOAD_PATH = process.env.UPLOAD_PATH || 'images';
export const UPLOAD_PATH_TEMP = process.env.UPLOAD_PATH_TEMP || 'temp';
export const UPLOAD_DIR = path.join(PUBLIC_DIR, UPLOAD_PATH);
export const UPLOAD_TEMP_DIR = path.join(PUBLIC_DIR, UPLOAD_PATH_TEMP);
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 МБ

/* JWT: в проде секреты обязательно задаются в .env */
export const AUTH_ACCESS_TOKEN_SECRET = process.env.AUTH_ACCESS_TOKEN_SECRET || 'dev-access-secret';
export const AUTH_REFRESH_TOKEN_SECRET = process.env.AUTH_REFRESH_TOKEN_SECRET || 'dev-refresh-secret';
export const AUTH_ACCESS_TOKEN_EXPIRY = process.env.AUTH_ACCESS_TOKEN_EXPIRY || '10m';
export const AUTH_REFRESH_TOKEN_EXPIRY = process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d';

/* Защита от забывчивости: на продакшене сервер не запустится с учебными секретами */
if (IS_PRODUCTION
  && (AUTH_ACCESS_TOKEN_SECRET.startsWith('dev-') || AUTH_REFRESH_TOKEN_SECRET.startsWith('dev-'))) {
  throw new Error('Задайте AUTH_ACCESS_TOKEN_SECRET и AUTH_REFRESH_TOKEN_SECRET для продакшена');
}

export const REFRESH_TOKEN_COOKIE = {
  name: 'refreshToken',
  options: {
    httpOnly: true,
    sameSite: 'lax',
    secure: IS_PRODUCTION, // на продакшене кука уходит только по HTTPS
    maxAge: ms(AUTH_REFRESH_TOKEN_EXPIRY as ms.StringValue),
    path: '/',
  } as CookieOptions,
};
