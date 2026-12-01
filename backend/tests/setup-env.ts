/* Выполняется до каждого файла с тестами, раньше импорта config.ts */
process.env.DB_ADDRESS = process.env.TEST_DB_ADDRESS || 'mongodb://127.0.0.1:27017/weblarek_test';
process.env.NODE_ENV = 'test';
