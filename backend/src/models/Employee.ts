import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface EmployeeAttributes {
  uuid: string;
  name: string;
  email: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface EmployeeCreationAttributes extends Optional<EmployeeAttributes, 'uuid'> {}

export class Employee extends Model<EmployeeAttributes, EmployeeCreationAttributes>
  implements EmployeeAttributes {
  declare uuid: string;
  declare name: string;
  declare email: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Employee.init(
  {
    uuid: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
  },
  {
    sequelize,
    tableName: 'employees',
    timestamps: true,
  }
);
