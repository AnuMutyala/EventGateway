import 'dotenv/config';
import app from './app';
import { logger } from './config/logger';
import { connectDatabase, ensureDatabase, sequelize } from './config/database';
import { Employee } from './models';
import { v4 as uuidv4 } from 'uuid';

const PORT = parseInt(process.env.PORT || '8000', 10);

async function seedInitialData(): Promise<void> {
  const count = await Employee.count();
  if (count > 0) return;

  logger.info('Seeding initial employee data...');

  await Employee.bulkCreate([
    { uuid: uuidv4(), name: 'Alice Johnson', email: 'alice.johnson@company.com' },
    { uuid: uuidv4(), name: 'Bob Smith', email: 'bob.smith@company.com' },
    { uuid: uuidv4(), name: 'Carol Davis', email: 'carol.davis@company.com' },
    { uuid: uuidv4(), name: 'David Wilson', email: 'david.wilson@company.com' },
    { uuid: uuidv4(), name: 'Emma Brown', email: 'emma.brown@company.com' },
  ]);

  logger.info('Initial employee data seeded');
}

async function start(): Promise<void> {
  try {
    await ensureDatabase();
    await connectDatabase();
    await sequelize.sync({ alter: true });
    logger.info('Database synchronized');

    await seedInitialData();

    app.listen(PORT, '0.0.0.0', () => {
      logger.info(`Server listening on port ${PORT}`);
    });
  } catch (err: any) {
    logger.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
}

start();
