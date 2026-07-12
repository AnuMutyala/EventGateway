import { Op } from 'sequelize';
import { Registration } from '../models/Registration';
import { sequelize } from '../models';

export async function findRegistrationByEventAndEmail(
  eventUuid: string,
  emailAddress: string
): Promise<Registration | null> {
  return Registration.findOne({
    where: {
      eventUuid,
      emailAddress: sequelize.where(
        sequelize.fn('LOWER', sequelize.col('emailAddress')),
        Op.eq,
        emailAddress.toLowerCase()
      ) as any,
    },
  });
}

export async function createRegistrationWithNextNo(
  eventUuid: string,
  emailAddress: string,
  registrationUuid: string
): Promise<Registration> {
  return sequelize.transaction(async (t) => {
    const maxReg = await Registration.findOne({
      where: { eventUuid },
      order: [['registrationNo', 'DESC']],
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    const nextNo = maxReg
      ? String(parseInt(maxReg.registrationNo, 10) + 1).padStart(5, '0')
      : '00001';

    return Registration.create(
      {
        uuid: registrationUuid,
        eventUuid,
        emailAddress,
        registrationNo: nextNo,
      },
      { transaction: t }
    );
  });
}


