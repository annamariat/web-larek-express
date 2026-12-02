import { Router } from 'express';

import {
  getCurrentUser, login, logout, refreshAccessToken, register,
} from '../controllers/auth';
import auth from '../middlewares/auth';
import { loginLimiter, registerLimiter } from '../middlewares/rate-limit';
import { validateLogin, validateRegister } from '../middlewares/validations';

const authRouter = Router();

authRouter.post('/register', registerLimiter, validateRegister, register);
authRouter.post('/login', loginLimiter, validateLogin, login);
authRouter.get('/token', refreshAccessToken);
authRouter.get('/logout', logout);
authRouter.get('/user', auth, getCurrentUser);

export default authRouter;
