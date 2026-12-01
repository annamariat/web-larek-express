import { Router } from 'express';

import uploadFile from '../controllers/upload';
import admin from '../middlewares/admin';
import auth from '../middlewares/auth';
import fileMiddleware from '../middlewares/file';

const uploadRouter = Router();

/* Загружать картинки может только администратор */
uploadRouter.post('/', auth, admin, fileMiddleware.single('file'), uploadFile);

export default uploadRouter;
