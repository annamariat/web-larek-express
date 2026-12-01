/* Назначает пользователя администратором: npm run make-admin -- admin@ya.ru
   Снять роль: npm run make-admin -- admin@ya.ru --remove */
import mongoose from 'mongoose';

import { DB_ADDRESS } from '../src/config';
import User from '../src/models/user';

const makeAdmin = async () => {
  const [email, flag] = process.argv.slice(2);
  if (!email) {
    throw new Error('Укажите почту: npm run make-admin -- admin@ya.ru');
  }
  const role = flag === '--remove' ? 'user' : 'admin';

  await mongoose.connect(DB_ADDRESS);
  const user = await User.findOneAndUpdate({ email }, { role }, { new: true });
  await mongoose.disconnect();

  if (!user) {
    throw new Error(`Пользователь ${email} не найден. Сначала зарегистрируйтесь.`);
  }
  // eslint-disable-next-line no-console
  console.log(`${email}: роль «${user.role}»`);
};

makeAdmin().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error.message);
  process.exit(1);
});
