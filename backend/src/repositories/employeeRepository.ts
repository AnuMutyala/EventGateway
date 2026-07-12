import { Employee } from '../models/Employee';

export async function findAllEmployees(): Promise<Employee[]> {
  return Employee.findAll({
    attributes: ['uuid', 'name', 'email'],
    order: [['name', 'ASC']],
  });
}

export async function findEmployeeByPk(uuid: string): Promise<Employee | null> {
  return Employee.findByPk(uuid);
}

export async function createEmployee(data: { name: string; email: string }): Promise<Employee> {
  return Employee.create({ name: data.name, email: data.email });
}
