import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface RegistrationAttributes {
  uuid: string;
  eventUuid: string;
  emailAddress: string;
  registrationNo: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RegistrationCreationAttributes extends Optional<RegistrationAttributes, 'uuid'> {}

export class Registration extends Model<RegistrationAttributes, RegistrationCreationAttributes>
  implements RegistrationAttributes {
  declare uuid: string;
  declare eventUuid: string;
  declare emailAddress: string;
  declare registrationNo: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Registration.init(
  {
    uuid: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    eventUuid: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    emailAddress: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    registrationNo: {
      type: DataTypes.STRING(5),
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'registrations',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['eventUuid', 'emailAddress'],
        name: 'unique_event_email',
      },
      {
        unique: true,
        fields: ['eventUuid', 'registrationNo'],
        name: 'unique_event_reg_no',
      },
    ],
  }
);
