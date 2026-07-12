import { QueryInterface } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';

const employees = [
  { uuid: uuidv4(), name: 'Alice Johnson', email: 'alice.johnson@company.com' },
  { uuid: uuidv4(), name: 'Bob Smith', email: 'bob.smith@company.com' },
  { uuid: uuidv4(), name: 'Carol Davis', email: 'carol.davis@company.com' },
  { uuid: uuidv4(), name: 'David Wilson', email: 'david.wilson@company.com' },
  { uuid: uuidv4(), name: 'Emma Brown', email: 'emma.brown@company.com' },
];

export async function up(queryInterface: QueryInterface): Promise<void> {
  const now = new Date();
  await queryInterface.bulkInsert(
    'employees',
    employees.map((e) => ({ ...e, createdAt: now, updatedAt: now }))
  );
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.bulkDelete('employees', {
    email: employees.map((e) => e.email),
  } as any);
}
