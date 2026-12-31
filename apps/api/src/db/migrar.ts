import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { comBancoDireto } from './direta.js';

await comBancoDireto(async (db) => {
  await migrate(db, { migrationsFolder: fileURLToPath(new URL('../../migracoes', import.meta.url)) });
  console.log('Tabelas em dia.');
});
