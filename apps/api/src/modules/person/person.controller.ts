import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreatePersonDto, UpdatePersonDto } from './person.dto';
import { PersonService } from './person.service';
import { Tenant } from '../../common/decorators';

@ApiTags('person')
@Controller('persons')
export class PersonController {
  constructor(private readonly svc: PersonService) {}

  @Get()
  search(
    @Tenant() councilId: string,
    @Query('q') q?: string,
    @Query('clanId') clanId?: string,
    @Query('generation') generation?: string,
  ) {
    return this.svc.search(councilId, {
      q,
      clanId,
      generation: generation ? Number(generation) : undefined,
    });
  }

  @Get(':id')
  get(@Tenant() councilId: string, @Param('id') id: string) {
    return this.svc.getDeep(councilId, id);
  }

  @Post()
  create(@Tenant() councilId: string, @Body() dto: CreatePersonDto) {
    return this.svc.create(councilId, dto);
  }

  @Patch(':id')
  update(@Tenant() councilId: string, @Param('id') id: string, @Body() dto: UpdatePersonDto) {
    return this.svc.update(councilId, id, dto);
  }

  /**
   * AI gợi ý "có thể là cùng người" giữa các Person — gọi sang ai-service.
   * Trả về danh sách (otherPersonId, score, reasons[]).
   */
  @Get(':id/match-suggestions')
  matchSuggestions(@Tenant() councilId: string, @Param('id') id: string) {
    return this.svc.suggestMatches(councilId, id);
  }
}
