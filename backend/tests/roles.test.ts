import User from '../src/models/user';
import {
  api, clearDb, connectTestDb, createProduct, disconnectTestDb, productData, registerUser,
} from './helpers';

beforeAll(connectTestDb);
beforeEach(clearDb);
afterAll(disconnectTestDb);

describe('Роль администратора', () => {
  it('без токена — 401', async () => {
    const res = await api().post('/product').send(productData());
    expect(res.status).toBe(401);
  });

  it('с плохим токеном — 401', async () => {
    const res = await api().post('/product').set('Authorization', 'Bearer fake').send(productData());
    expect(res.status).toBe(401);
  });

  it('обычный пользователь не может создать, изменить, удалить товар и загрузить картинку — 403', async () => {
    const user = await registerUser('user');
    const product = await createProduct();
    const auth = user.authorization;

    const responses = await Promise.all([
      api().post('/product').set('Authorization', auth).send(productData({ title: 'Новый' })),
      api().patch(`/product/${product._id}`).set('Authorization', auth).send({ price: 1 }),
      api().delete(`/product/${product._id}`).set('Authorization', auth),
      api().post('/upload').set('Authorization', auth),
    ]);

    responses.forEach((res) => {
      expect(res.status).toBe(403);
      expect(res.body.message).toBe('Недостаточно прав');
    });
  });

  it('роль нельзя задать при регистрации — 400', async () => {
    const res = await api()
      .post('/auth/register')
      .send({ email: 'hacker@example.com', password: 'secret123', role: 'admin' });
    expect(res.status).toBe(400);
    expect(await User.exists({ email: 'hacker@example.com' })).toBeNull();
  });

  it('новый пользователь — обычный, роль видна в /auth/user', async () => {
    const user = await registerUser('user');
    const res = await api().get('/auth/user').set('Authorization', user.authorization);
    expect(res.body.user.role).toBe('user');
  });

  it('снятая роль действует сразу, с тем же токеном', async () => {
    const admin = await registerUser('admin');
    const first = await api().post('/product').set('Authorization', admin.authorization).send(productData());
    expect(first.status).toBe(201);

    await User.updateOne({ email: admin.email }, { role: 'user' });

    const second = await api()
      .post('/product')
      .set('Authorization', admin.authorization)
      .send(productData({ title: 'Второй' }));
    expect(second.status).toBe(403);
  });
});
