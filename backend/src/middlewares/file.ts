import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer, { Options } from 'multer';

import { MAX_FILE_SIZE, UPLOAD_TEMP_DIR } from '../config';
import BadRequestError from '../errors/bad-request-error';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/svg+xml', 'image/webp'];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOAD_TEMP_DIR, { recursive: true });
    cb(null, UPLOAD_TEMP_DIR);
  },
  /* Имя файла генерируем сами: пользовательское имя может совпасть с чужим или содержать «../» */
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomBytes(8).toString('hex')}${ext}`);
  },
});

const fileFilter: Options['fileFilter'] = (_req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
  return cb(new BadRequestError('Можно загружать только изображения: png, jpg, gif, svg, webp'));
};

export default multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
});
