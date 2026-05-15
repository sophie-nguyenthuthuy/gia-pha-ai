import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { SourceKind } from '@giapha/db';
import { SourceService } from './source.service';
import { Tenant } from '../../common/decorators';

class CreateSourceDto {
  @IsOptional() @IsUUID() clanId?: string;
  @IsEnum(SourceKind) kind!: SourceKind;
  @IsString() title!: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() recordedBy?: string;
  @IsOptional() @IsString() recordedAt?: string;
}

class PresignDto {
  @IsString() filename!: string;
  @IsString() contentType!: string;
}

@ApiTags('source')
@Controller('sources')
export class SourceController {
  constructor(private readonly svc: SourceService) {}

  @Get()
  list(@Tenant() councilId: string) {
    return this.svc.list(councilId);
  }

  @Get(':id')
  get(@Tenant() councilId: string, @Param('id') id: string) {
    return this.svc.get(councilId, id);
  }

  @Post()
  create(@Tenant() councilId: string, @Body() dto: CreateSourceDto) {
    return this.svc.create(councilId, dto);
  }

  /** Yêu cầu pre-signed S3 PUT — upload trực tiếp lên MinIO/S3, không qua API. */
  @Post(':id/presign-upload')
  presignUpload(
    @Tenant() councilId: string,
    @Param('id') id: string,
    @Body() dto: PresignDto,
  ) {
    return this.svc.presignUpload(councilId, id, dto);
  }
}
