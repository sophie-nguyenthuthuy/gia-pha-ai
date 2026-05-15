import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, IsUUID } from 'class-validator';
import { ContributionStatus } from '@giapha/db';
import { ContributionService } from './contribution.service';
import { CurrentUser, Tenant } from '../../common/decorators';
import { JwtPayload } from '../../common/auth/jwt.service';

class CreateContributionDto {
  @IsIn(['create_person', 'edit_person', 'add_marriage', 'add_photo', 'add_source'])
  kind!: string;
  @IsOptional() @IsUUID() personId?: string;
  payload!: Record<string, unknown>;
  @IsOptional() @IsString() reason?: string;
}

class ReviewDto {
  @IsIn(['APPROVED', 'REJECTED'])
  decision!: 'APPROVED' | 'REJECTED';
  @IsOptional() @IsString() note?: string;
}

@ApiTags('contribution')
@Controller('contributions')
export class ContributionController {
  constructor(private readonly svc: ContributionService) {}

  @Get()
  list(@Tenant() councilId: string, @Query('status') status?: ContributionStatus) {
    return this.svc.list(councilId, status);
  }

  @Post()
  submit(
    @Tenant() councilId: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateContributionDto,
  ) {
    return this.svc.submit(councilId, user.sub, dto);
  }

  @Post(':id/review')
  review(
    @Tenant() councilId: string,
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: ReviewDto,
  ) {
    return this.svc.review(councilId, user.sub, id, dto.decision, dto.note);
  }
}
