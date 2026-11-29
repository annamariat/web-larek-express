import path from 'path';
import dotenv from 'dotenv';
import ms from 'ms';
import { CookieOptions } from 'express';

dotenv.config();

/* Все настройки берутся из переменных окружения (.env), а здесь — значения по умолчанию */
export const PORT = Number(process.env.PORT) || 3000;
export const DB_ADDRESS = process.env.DB_ADDRESS || 'mongodb://127.0.0.1:27017/weblarek';
export const ORIGIN_ALLOW = process.env.ORIGIN_ALLOW || 'http://localhost:5173';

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

export const REFRESH_TOKEN_COOKIE = {
  name: 'refreshToken',
  options: {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: ms(AUTH_REFRESH_TOKEN_EXPIRY as ms.StringValue),
    path: '/',
  } as CookieOptions,
};
