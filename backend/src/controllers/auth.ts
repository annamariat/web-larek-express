import { NextFunction, Request, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { Error as MongooseError, HydratedDocument, isValidObjectId } from 'mongoose';

import User, { IUser } from '../models/user';
import { AUTH_REFRESH_TOKEN_SECRET, REFRESH_TOKEN_COOKIE } from '../config';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/conflict-error';
import NotFoundError from '../errors/not-found-error';
import UnauthorizedError from '../errors/unauthorized-error';

type TUserDocument = HydratedDocument<IUser, {
  generateAccessToken(): string;
  generateRefreshToken(): string;
}>;

const publicUser = (user: IUser) => ({ email: user.email, name: user.name });

/**
 * Выпускает пару токенов, сохраняет refresh-токен в базе,
 * кладёт его в httpOnly-куку и отправляет ответ с access-токеном.
 */
const sendTokens = async (user: TUserDocument, res: Response, status = 200) => {
  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.tokens.push({ token: refreshToken });
  await user.save();

  res.cookie(REFRESH_TOKEN_COOKIE.name, refreshToken, REFRESH_TOKEN_COOKIE.options);
  return res.status(status).send({ user: publicUser(user), success: true, accessToken });
};

/** Достаёт _id из refresh-токена в куке. Бросает 401, если куки нет или токен невалиден */
const getRefreshPayload = (req: Request) => {
  const token = req.cookies[REFRESH_TOKEN_COOKIE.name] as string | undefined;
  if (!token) throw new UnauthorizedError('Refresh-токен не передан');

  try {
    const payload = jwt.verify(token, AUTH_REFRESH_TOKEN_SECRET) as JwtPayload & { _id: string };
    return { token, _id: payload._id };
  } catch (_error) {
    throw new UnauthorizedError('Refresh-токен недействителен или истёк');
  }
};

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password } = req.body;
    const user = new User({ name, email, password });
    return await sendTokens(user, res, 201);
  } catch (error) {
    if (error instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(error.message));
    }
    if (error instanceof Error && error.message.includes('E11000')) {
      return next(new ConflictError('Пользователь с таким email уже существует'));
    }
    return next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const user = await User.findUserByCredentials(email, password);
    return await sendTokens(user, res);
  } catch (error) {
    return next(error);
  }
};

export const refreshAccessToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, _id } = getRefreshPayload(req);
    const user = await User.findById(_id).select('+tokens');
    if (!user) throw new NotFoundError('Пользователь не найден');

    /* Токен должен быть в базе: после выхода или повторного использования он уже недействителен */
    const index = user.tokens.findIndex((item) => item.token === token);
    if (index === -1) throw new UnauthorizedError('Refresh-токен недействителен');

    user.tokens.splice(index, 1); // старый токен удаляем, выдаём новую пару (ротация)
    return await sendTokens(user, res);
  } catch (error) {
    return next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, _id } = getRefreshPayload(req);
    if (!isValidObjectId(_id)) throw new BadRequestError('Невалидный id пользователя');

    const user = await User.findByIdAndUpdate(_id, { $pull: { tokens: { token } } });
    if (!user) throw new NotFoundError('Пользователь не найден');

    /* Кука с истёкшим сроком — браузер её удалит */
    res.cookie(REFRESH_TOKEN_COOKIE.name, '', { ...REFRESH_TOKEN_COOKIE.options, maxAge: -1 });
    return res.send({ success: true });
  } catch (error) {
    return next(error);
  }
};

export const getCurrentUser = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(res.locals.user._id);
    if (!user) throw new NotFoundError('Пользователь не найден');
    return res.send({ user: publicUser(user), success: true });
  } catch (error) {
    return next(error);
  }
};
