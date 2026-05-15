import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsIn, IsInt, IsString, Min } from 'class-validator';
import { PublicationService } from './publication.service';
import { Tenant } from '../../common/decorators';

class CreatePublicationDto {
  @IsString() title!: string;
  @IsIn(['deluxe_leather', 'standard_hardcover', 'softcover', 'a0_chart_only'])
  edition!: string;
  @IsInt() @Min(1) copies!: number;
}

@ApiTags('publication')
@Controller('publications')
export class PublicationController {
  constructor(private readonly svc: PublicationService) {}

  @Get()
  list(@Tenant() councilId: string) {
    return this.svc.list(councilId);
  }

  @Post()
  create(@Tenant() councilId: string, @Body() dto: CreatePublicationDto) {
    return this.svc.create(councilId, dto);
  }

  @Post(':id/render')
  render(@Tenant() councilId: string, @Param('id') id: string) {
    return this.svc.enqueueRender(councilId, id);
  }
}
