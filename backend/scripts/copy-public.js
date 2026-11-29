/* tsc собирает только .ts-файлы, поэтому папку public с картинками копируем в dist отдельно */
const fs = require('fs');
const path = require('path');

fs.cpSync(path.join(__dirname, '..', 'src', 'public'), path.join(__dirname, '..', 'dist', 'public'), {
  recursive: true,
});
