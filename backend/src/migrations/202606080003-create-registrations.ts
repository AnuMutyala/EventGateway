import { QueryInterface, DataTypes } from 'sequelize';

export async function up(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.createTable('registrations', {
    uuid: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    eventUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'events',
        key: 'uuid',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    emailAddress: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    registrationNo: {
      type: DataTypes.STRING(5),
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  });

  await queryInterface.addIndex('registrations', ['eventUuid', 'emailAddress'], {
    unique: true,
    name: 'unique_event_email',
  });

  await queryInterface.addIndex('registrations', ['eventUuid', 'registrationNo'], {
    unique: true,
    name: 'unique_event_reg_no',
  });
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.dropTable('registrations');
}
