import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { ClanService } from './clan.service';
import { Tenant } from '../../common/decorators';

class CreateClanDto {
  @IsString() surname!: string;
  @IsOptional() @IsString() lineageMid?: string;
  @IsOptional() @IsString() branchName?: string;
  @IsOptional() @IsString() historyNotes?: string;
}

@ApiTags('clan')
@Controller('clans')
export class ClanController {
  constructor(private readonly svc: ClanService) {}

  @Get()
  list(@Tenant() councilId: string, @Query('q') q?: string) {
    return this.svc.list(councilId, q);
  }

  @Get(':id')
  get(@Tenant() councilId: string, @Param('id') id: string) {
    return this.svc.get(councilId, id);
  }

  @Post()
  create(@Tenant() councilId: string, @Body() dto: CreateClanDto) {
    return this.svc.create(councilId, dto);
  }

  /** Cây phả hệ rút gọn (chỉ id, name, fatherId, generation) — frontend tự render */
  @Get(':id/tree')
  tree(@Tenant() councilId: string, @Param('id') id: string) {
    return this.svc.tree(councilId, id);
  }
}
