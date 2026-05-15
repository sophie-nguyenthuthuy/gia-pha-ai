import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, IsUUID } from 'class-validator';
import { OcrService } from './ocr.service';
import { Tenant } from '../../common/decorators';

class EnqueueOcrDto {
  @IsUUID() sourceId!: string;
  @IsOptional() @IsUUID() pageId?: string;
  @IsIn(['han_nom_calligraphy', 'vi_modern_handwriting', 'vi_typed'])
  pipeline!: string;
}

class ReviewRegionDto {
  @IsString() reviewedText!: string;
}

@ApiTags('ocr')
@Controller('ocr')
export class OcrController {
  constructor(private readonly svc: OcrService) {}

  /** Đẩy job OCR vào BullMQ. Worker pick lên, gọi ai-service. */
  @Post('jobs')
  enqueue(@Tenant() councilId: string, @Body() dto: EnqueueOcrDto) {
    return this.svc.enqueue(councilId, dto);
  }

  @Get('documents/:id')
  getDocument(@Tenant() councilId: string, @Param('id') id: string) {
    return this.svc.getDocument(councilId, id);
  }

  /** Người duyệt sửa transcript của 1 region (bounding box). */
  @Patch('regions/:id')
  reviewRegion(
    @Tenant() councilId: string,
    @Param('id') id: string,
    @Body() dto: ReviewRegionDto,
  ) {
    return this.svc.reviewRegion(councilId, id, dto.reviewedText);
  }
}
