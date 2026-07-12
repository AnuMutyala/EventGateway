import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface EventAttributes {
  uuid: string;
  name: string;
  dateTime: Date;
  address: string;
  postalCode: string;
  deadline: Date;
  capacity: number;
  handlerUuid: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface EventCreationAttributes extends Optional<EventAttributes, 'uuid'> {}

export class Event extends Model<EventAttributes, EventCreationAttributes>
  implements EventAttributes {
  declare uuid: string;
  declare name: string;
  declare dateTime: Date;
  declare address: string;
  declare postalCode: string;
  declare deadline: Date;
  declare capacity: number;
  declare handlerUuid: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Event.init(
  {
    uuid: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    dateTime: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'dateTime',
    },
    address: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    postalCode: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    deadline: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    capacity: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    handlerUuid: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'events',
    timestamps: true,
  }
);
