import { Body, Controller, Get, Post, Route, SuccessResponse } from 'tsoa';
import { listPublicEventsService, registerForEventService } from '../services/registrationService';
import { PublicEventItem, RegisterInput, RegisterResponse } from '../types';

// ── Public: Events ───────────────────────────────────────────────────────────

@Route('public/events')
export class PublicEventsController extends Controller {
  @Get('/')
  @SuccessResponse('200')
  public async listPublicEvents(): Promise<PublicEventItem[]> {
    return listPublicEventsService();
  }
}

// ── Public: Register ─────────────────────────────────────────────────────────

@Route('public/register')
export class PublicRegisterController extends Controller {
  @Post('/')
  @SuccessResponse('200')
  public async registerForEvent(@Body() body: RegisterInput): Promise<RegisterResponse> {
    return registerForEventService(body);
  }
}
