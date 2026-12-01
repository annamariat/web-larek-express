import {
  api, clearDb, connectTestDb, createProduct, disconnectTestDb, productData, registerUser,
} from './helpers';

beforeAll(connectTestDb);
beforeEach(clearDb);
afterAll(disconnectTestDb);

describe('GET /product — каталог', () => {
  it('отдаёт список товаров и их количество', async () => {
    await createProduct({ title: 'Первый' });
    await createProduct({ title: 'Второй' });

    const res = await api().get('/product');

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.items.map((p: { title: string }) => p.title)).toEqual(['Первый', 'Второй']);
  });

  it('отдаёт один товар по id', async () => {
    const product = await createProduct();
    const res = await api().get(`/product/${product._id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Тестовый товар');
  });

  it('404, если товара нет', async () => {
    const res = await api().get('/product/000000000000000000000000');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Товар не найден');
  });

  it('400 на невалидный id', async () => {
    const res = await api().get('/product/not-an-id');
    expect(res.status).toBe(400);
  });
});

describe('Создание, изменение и удаление товара (админ)', () => {
  it('админ создаёт товар — 201', async () => {
    const admin = await registerUser('admin');
    const res = await api().post('/product').set('Authorization', admin.authorization).send(productData());
    expect(res.status).toBe(201);
    expect(res.body._id).toBeDefined();
  });

  it('409, если название уже занято', async () => {
    const admin = await registerUser('admin');
    await createProduct();
    const res = await api().post('/product').set('Authorization', admin.authorization).send(productData());
    expect(res.status).toBe(409);
  });

  it('400, если нет обязательных полей', async () => {
    const admin = await registerUser('admin');
    const res = await api().post('/product').set('Authorization', admin.authorization).send({ title: 'Без картинки' });
    expect(res.status).toBe(400);
  });

  it('админ меняет цену — 200', async () => {
    const admin = await registerUser('admin');
    const product = await createProduct();
    const res = await api()
      .patch(`/product/${product._id}`)
      .set('Authorization', admin.authorization)
      .send({ price: 500 });
    expect(res.status).toBe(200);
    expect(res.body.price).toBe(500);
  });

  it('админ удаляет товар — 200, и товара больше нет', async () => {
    const admin = await registerUser('admin');
    const product = await createProduct();
    const res = await api().delete(`/product/${product._id}`).set('Authorization', admin.authorization);
    expect(res.status).toBe(200);
    expect((await api().get(`/product/${product._id}`)).status).toBe(404);
  });
});
