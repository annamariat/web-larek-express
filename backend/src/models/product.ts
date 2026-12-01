import mongoose, { Schema } from 'mongoose';

import { removeImage } from '../utils/files';

export interface IImage {
  fileName: string;
  originalName: string;
}

export interface IProduct {
  title: string;
  image: IImage;
  category: string;
  description?: string;
  price: number | null;
}

/* Вложенная схема картинки: _id ей не нужен */
const imageSchema = new Schema<IImage>(
  {
    fileName: {
      type: String,
      required: [true, 'Поле "image.fileName" должно быть заполнено'],
    },
    originalName: {
      type: String,
      required: [true, 'Поле "image.originalName" должно быть заполнено'],
    },
  },
  { _id: false },
);

const productSchema = new Schema<IProduct>(
  {
    title: {
      type: String,
      unique: true,
      required: [true, 'Поле "title" должно быть заполнено'],
      minlength: [2, 'Минимальная длина поля "title" - 2'],
      maxlength: [30, 'Максимальная длина поля "title" - 30'],
    },
    image: {
      type: imageSchema,
      required: [true, 'Поле "image" должно быть заполнено'],
    },
    category: {
      type: String,
      required: [true, 'Поле "category" должно быть заполнено'],
    },
    description: {
      type: String,
    },
    price: {
      type: Number,
      default: null,
      min: [0, 'Цена не может быть отрицательной'],
    },
  },
  { versionKey: false },
);

/**
 * Удаляет файл картинки, только если ни один товар больше на неё не ссылается.
 * Одну картинку могут использовать несколько товаров: удалим один — у других она не пропадёт.
 * Модель берём по имени, потому что функция объявлена раньше, чем модель создана.
 */
export const removeImageIfUnused = async (fileName: string) => {
  const isUsed = await mongoose.model('product').exists({ 'image.fileName': fileName });
  if (!isUsed) await removeImage(fileName);
};

/* После удаления товара удаляем и его картинку, чтобы на сервере не копились лишние файлы.
   Хуки регистрируются ДО mongoose.model(), иначе Mongoose их не увидит */
productSchema.post('findOneAndDelete', async (doc: IProduct | null) => {
  if (doc?.image?.fileName) await removeImageIfUnused(doc.image.fileName);
});

export default mongoose.model<IProduct>('product', productSchema);
