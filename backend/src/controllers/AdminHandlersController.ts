import { Controller, Get, Route, SuccessResponse } from 'tsoa';
import { findAllEmployees } from '../repositories/employeeRepository';

type HandlerDTO = {
  uuid: string;
  name: string;
  email: string;
};

@Route('admin/handlers')
export class AdminHandlersController extends Controller {
  @Get('/')
  @SuccessResponse('200')
  public async listHandlers(): Promise<HandlerDTO[]> {
    const employees = await findAllEmployees();
    return employees.map(e => ({
      uuid: e.uuid,
      name: e.name,
      email: e.email,
    }));
  }
}
