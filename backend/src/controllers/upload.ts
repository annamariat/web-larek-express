import { NextFunction, Request, Response } from 'express';

import BadRequestError from '../errors/bad-request-error';
import { toPublicFileName } from '../utils/files';

/**
 * Файл уже сохранён multer во временную папку. Возвращаем путь, по которому
 * картинка будет доступна, когда товар сохранят, и исходное имя файла.
 */
const uploadFile = (req: Request, res: Response, next: NextFunction) => {
  if (!req.file) return next(new BadRequestError('Файл не передан'));

  /* multer читает имя файла в latin1 — перекодируем, чтобы не сломать кириллицу */
  const originalName = Buffer.from(req.file.originalname, 'latin1').toString('utf8');

  return res.status(201).send({
    fileName: toPublicFileName(req.file.filename),
    originalName,
  });
};

export default uploadFile;
