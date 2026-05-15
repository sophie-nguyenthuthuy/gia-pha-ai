import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from './common/guards/jwt-auth.guard';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Public()
  @Get()
  ping() {
    return { ok: true, service: 'giapha-api', time: new Date().toISOString() };
  }
}
