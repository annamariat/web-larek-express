/** Автотесты API: Jest + ts-jest (TypeScript) + supertest (HTTP-запросы без запуска сервера) */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  // переменные окружения задаются до импорта приложения: тесты работают с отдельной базой
  setupFiles: ['<rootDir>/tests/setup-env.ts'],
  // все файлы работают с одной тестовой базой, поэтому запускаем их по очереди
  maxWorkers: 1,
};
