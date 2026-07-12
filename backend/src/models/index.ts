import { Employee } from './Employee';
import { Event } from './Event';
import { Registration } from './Registration';
import { sequelize } from '../config/database';
import { logger } from '../config/logger';

// Associations
Employee.hasMany(Event, { foreignKey: 'handlerUuid', as: 'events' });
Event.belongsTo(Employee, { foreignKey: 'handlerUuid', as: 'handler' });

Event.hasMany(Registration, { foreignKey: 'eventUuid', as: 'registrations' });
Registration.belongsTo(Event, { foreignKey: 'eventUuid', as: 'event' });

export async function syncDatabase(): Promise<void> {
  await sequelize.sync({ alter: false });
  logger.info('Database synchronized');
}

export async function initDatabase(): Promise<void> {
  await sequelize.sync({ force: false });
  logger.info('Database tables created/verified');
}

export { Employee, Event, Registration, sequelize };
