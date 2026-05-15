import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma, SourceKind } from '@giapha/db';

interface CreateSourceInput {
  clanId?: string;
  kind: SourceKind;
  title: string;
  description?: string;
  recordedBy?: string;
  recordedAt?: string;
}

@Injectable()
export class SourceService {
  list(councilId: string) {
    return prisma.source.findMany({
      where: { councilId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async get(councilId: string, id: string) {
    const s = await prisma.source.findFirst({
      where: { id, councilId },
      include: { pages: { orderBy: { pageNumber: 'asc' } }, ocrDocuments: true },
    });
    if (!s) throw new NotFoundException('Source not found');
    return s;
  }

  create(councilId: string, dto: CreateSourceInput) {
    return prisma.source.create({
      data: {
        councilId,
        clanId: dto.clanId ?? null,
        kind: dto.kind,
        title: dto.title,
        description: dto.description ?? null,
        recordedBy: dto.recordedBy ?? null,
        recordedAt: dto.recordedAt ?? null,
      },
    });
  }

  /**
   * Sinh pre-signed PUT URL cho MinIO/S3.
   * Implementation thật dùng `@aws-sdk/s3-request-presigner`. Stub trả về
   * placeholder để contract ổn định khi frontend phát triển song song.
   */
  async presignUpload(
    councilId: string,
    sourceId: string,
    dto: { filename: string; contentType: string },
  ) {
    const source = await prisma.source.findFirst({ where: { id: sourceId, councilId } });
    if (!source) throw new NotFoundException('Source not found');

    const key = `sources/${councilId}/${sourceId}/${Date.now()}-${dto.filename}`;
    return {
      key,
      // TODO: real presign via @aws-sdk/s3-request-presigner
      uploadUrl: `${process.env.S3_ENDPOINT}/${process.env.S3_BUCKET_SOURCES}/${key}?X-Amz-Signature=stub`,
      expiresIn: 900,
    };
  }
}
