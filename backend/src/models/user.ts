import mongoose, { Model, Schema } from 'mongoose';
import validator from 'validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import {
  AUTH_ACCESS_TOKEN_EXPIRY,
  AUTH_ACCESS_TOKEN_SECRET,
  AUTH_REFRESH_TOKEN_EXPIRY,
  AUTH_REFRESH_TOKEN_SECRET,
} from '../config';
import UnauthorizedError from '../errors/unauthorized-error';

export interface IToken {
  token: string;
}

export interface IUser {
  name: string;
  email: string;
  password: string;
  tokens: IToken[];
  role: 'user' | 'admin';
}

/* Методы документа: выпуск токенов */
interface IUserMethods {
  generateAccessToken(): string;
  generateRefreshToken(): string;
}

/* Статический метод модели: поиск по почте и паролю */
interface IUserModel extends Model<IUser, object, IUserMethods> {
  findUserByCredentials(
    email: string,
    password: string,
  ): Promise<mongoose.HydratedDocument<IUser, IUserMethods>>;
}

const userSchema = new Schema<IUser, IUserModel, IUserMethods>(
  {
    name: {
      type: String,
      default: 'Ё-мое',
      minlength: [2, 'Минимальная длина поля "name" - 2'],
      maxlength: [30, 'Максимальная длина поля "name" - 30'],
    },
    email: {
      type: String,
      required: [true, 'Поле "email" должно быть заполнено'],
      unique: true,
      validate: {
        validator: (value: string) => validator.isEmail(value),
        message: 'Поле "email" должно быть валидным email-адресом',
      },
    },
    password: {
      type: String,
      required: [true, 'Поле "password" должно быть заполнено'],
      minlength: [6, 'Минимальная длина поля "password" - 6'],
      select: false, // хеш пароля не отдаётся из базы по умолчанию
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    tokens: {
      type: [{ token: { type: String, required: true } }],
      select: false, // refresh-токены тоже
    },
  },
  { versionKey: false },
);

/* Пароль хешируется перед сохранением, только если он изменился */
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  return next();
});

userSchema.methods.generateAccessToken = function generateAccessToken() {
  return jwt.sign({ _id: this._id.toString() }, AUTH_ACCESS_TOKEN_SECRET, {
    expiresIn: AUTH_ACCESS_TOKEN_EXPIRY,
  } as jwt.SignOptions);
};

userSchema.methods.generateRefreshToken = function generateRefreshToken() {
  return jwt.sign({ _id: this._id.toString() }, AUTH_REFRESH_TOKEN_SECRET, {
    expiresIn: AUTH_REFRESH_TOKEN_EXPIRY,
  } as jwt.SignOptions);
};

userSchema.statics.findUserByCredentials = async function findUserByCredentials(
  email: string,
  password: string,
) {
  const user = await this.findOne({ email }).select('+password +tokens');
  /* Одинаковое сообщение для неверной почты и пароля: не подсказываем, что почта существует */
  if (!user) throw new UnauthorizedError('Неправильные почта или пароль');

  const matched = await bcrypt.compare(password, user.password);
  if (!matched) throw new UnauthorizedError('Неправильные почта или пароль');

  return user;
};

export default mongoose.model<IUser, IUserModel>('user', userSchema);
