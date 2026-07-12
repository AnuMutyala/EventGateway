import { Controller, Get, Route, SuccessResponse } from 'tsoa';
import { Op } from 'sequelize';
import { Event } from '../models/Event';
import { Employee } from '../models/Employee';
import { makeRegCountSubquery } from '../repositories/eventRepository';

type PublicEventDTO = {
  uuid: string;
  name: string;
  dateTime: string;
  address: string;
  deadline: string;
};

@Route('public/events')
export class PublicEventsController extends Controller {
  @Get('/')
  @SuccessResponse('200')
  public async listPublicEvents(): Promise<PublicEventDTO[]> {
    const now = new Date();
    const registrationCountSubquery = makeRegCountSubquery();

    const events = await Event.findAll({
      where: { deadline: { [Op.gte]: now } },
      include: [
        { model: Employee, as: 'handler', attributes: [], required: false },
      ],
      attributes: {
        include: [[registrationCountSubquery, 'registrationCount']],
      },
      order: [['dateTime', 'ASC']],
    });

    const openEvents = events.filter(e => {
      const count = parseInt((e as any).dataValues.registrationCount as string, 10) || 0;
      return new Date(e.deadline) >= now && count < e.capacity;
    });

    return openEvents.map(e => ({
      uuid: e.uuid,
      name: e.name,
      dateTime: e.dateTime.toISOString(),
      address: e.address,
      deadline: e.deadline.toISOString(),
    }));
  }
}
