import fs from 'fs/promises';
import path from 'path';
import { CronJob } from 'cron';

import { UPLOAD_DIR, UPLOAD_PATH, UPLOAD_TEMP_DIR } from '../config';

/** Путь до картинки так, как он хранится в базе и отдаётся клиенту: /images/abc.png */
export const toPublicFileName = (fileName: string) => `/${UPLOAD_PATH}/${fileName}`;

const exists = async (file: string) => fs.access(file).then(() => true, () => false);

/**
 * Переносит загруженную картинку из временной папки в постоянную.
 * Если файла во временной папке нет (картинка уже постоянная), ничего не делает.
 * path.basename защищает от путей вида «../../secret».
 */
export const moveFromTemp = async (fileName: string) => {
  const name = path.basename(fileName);
  const tempFile = path.join(UPLOAD_TEMP_DIR, name);
  if (!(await exists(tempFile))) return;

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.rename(tempFile, path.join(UPLOAD_DIR, name));
};

/** Удаляет картинку из постоянной папки (если она там есть) */
export const removeImage = async (fileName: string) => {
  const file = path.join(UPLOAD_DIR, path.basename(fileName));
  if (await exists(file)) await fs.unlink(file);
};

const TEMP_FILE_TTL = 24 * 60 * 60 * 1000; // сутки

/** Удаляет из временной папки файлы старше суток: их так и не прикрепили к товару */
export const cleanTempDir = async () => {
  if (!(await exists(UPLOAD_TEMP_DIR))) return;
  const files = await fs.readdir(UPLOAD_TEMP_DIR);
  const now = Date.now();

  await Promise.all(files.map(async (name) => {
    const file = path.join(UPLOAD_TEMP_DIR, name);
    const { mtimeMs } = await fs.stat(file);
    if (now - mtimeMs > TEMP_FILE_TTL) await fs.unlink(file);
  }));
};

/** Очистка временной папки по расписанию cron: каждый час в 0 минут */
export const startTempCleanup = () => CronJob.from({
  cronTime: '0 * * * *',
  onTick: cleanTempDir,
  start: true,
});
