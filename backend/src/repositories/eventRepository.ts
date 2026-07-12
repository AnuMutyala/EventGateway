import { Op, WhereOptions, literal } from 'sequelize';
import { Event } from '../models/Event';
import { Employee } from '../models/Employee';
import { Registration } from '../models/Registration';

export function makeRegCountSubquery(): ReturnType<typeof literal> {
  return literal(
    `(SELECT COUNT(*) FROM \`registrations\` WHERE \`registrations\`.\`eventUuid\` = \`Event\`.\`uuid\`)`
  );
}

export function makeLikeOp(_dialect: string, value: string) {
  return { [Op.like]: value };
}

export async function findEventsWithHandler(
  eventWhere: WhereOptions,
  handlerWhere?: WhereOptions
): Promise<Event[]> {
  const regCountSubquery = makeRegCountSubquery();
  return Event.findAll({
    where: eventWhere,
    include: [
      {
        model: Employee,
        as: 'handler',
        attributes: ['uuid', 'name'],
        required: true,
        ...(handlerWhere ? { where: handlerWhere } : {}),
      },
    ],
    attributes: {
      include: [[regCountSubquery, 'registrationCount']],
    },
    order: [['createdAt', 'DESC']],
  });
}

export async function findEventByPk(uuid: string): Promise<Event | null> {
  const regCountSubquery = makeRegCountSubquery();
  return Event.findByPk(uuid, {
    attributes: {
      include: [[regCountSubquery, 'registrationCount']],
    },
  });
}

export async function findEventByName(name: string): Promise<Event | null> {
  return Event.findOne({ where: { name } });
}

export async function findOpenEventsByHandler(handlerUuid: string): Promise<Event[]> {
  const regCountSubquery = makeRegCountSubquery();
  return Event.findAll({
    where: { handlerUuid },
    attributes: {
      include: [[regCountSubquery, 'registrationCount']],
    },
  });
}

export async function findRegistrationsByEvent(eventUuid: string): Promise<Registration[]> {
  return Registration.findAll({
    where: { eventUuid },
    attributes: ['createdAt'],
    order: [['createdAt', 'ASC']],
  });
}

export async function createEvent(data: {
  name: string;
  dateTime: Date;
  address: string;
  postalCode: string;
  deadline: Date;
  capacity: number;
  handlerUuid: string;
}): Promise<Event> {
  return Event.create(data);
}

export async function closeEventByUuid(uuid: string): Promise<void> {
  await Event.update({ deadline: new Date() }, { where: { uuid } });
}

export async function deleteEventByUuid(uuid: string): Promise<void> {
  await Event.destroy({ where: { uuid } });
}
