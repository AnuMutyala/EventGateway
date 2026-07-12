import { Sequelize, Options } from 'sequelize';
import mysql2 from 'mysql2/promise';
import { logger } from './logger';

let sequelize: Sequelize;

const commonOptions: Partial<Options> = {
  logging: (msg) => logger.debug(msg),
  define: { timestamps: true, underscored: false },
};

if (process.env.DB_DIALECT === 'sqlite') {
  // Used for tests only (in-memory SQLite)
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: process.env.DB_STORAGE || ':memory:',
    ...commonOptions,
  });
} else if (process.env.DATABASE_URL) {
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'mysql',
    ...commonOptions,
  });
} else {
  const DB_HOST = process.env.DB_HOST || '127.0.0.1';
  const DB_PORT = parseInt(process.env.DB_PORT || '3306', 10);
  const DB_NAME = process.env.DB_NAME || 'event_registration';
  const DB_USER = process.env.DB_USER || 'root';
  const DB_PASSWORD = process.env.DB_PASSWORD || '';

  sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
    dialect: 'mysql',
    host: DB_HOST,
    port: DB_PORT,
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
    ...commonOptions,
  });
}

export { sequelize };

export async function ensureDatabase(): Promise<void> {
  // Skip for SQLite (tests) and DATABASE_URL (managed DBs)
  if (process.env.DB_DIALECT === 'sqlite' || process.env.DATABASE_URL) return;

  const DB_HOST = process.env.DB_HOST || '127.0.0.1';
  const DB_PORT = parseInt(process.env.DB_PORT || '3306', 10);
  const DB_NAME = process.env.DB_NAME || 'event_registration';
  const DB_USER = process.env.DB_USER || 'root';
  const DB_PASSWORD = process.env.DB_PASSWORD || '';

  const conn = await mysql2.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
  });

  await conn.execute(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await conn.end();
  logger.info(`Database "${DB_NAME}" ready`);
}

export async function connectDatabase(): Promise<void> {
  await sequelize.authenticate();
  const dialect = sequelize.getDialect();
  logger.info(`Database connection established (dialect: ${dialect})`);
}
