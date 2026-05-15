import { Injectable, NotFoundException } from '@nestjs/common';
import { Queue } from 'bullmq';
import { Redis } from 'ioredis';
import { prisma, OcrStatus } from '@giapha/db';

interface EnqueueInput {
  sourceId: string;
  pageId?: string;
  pipeline: string;
}

@Injectable()
export class OcrService {
  private readonly queue: Queue;

  constructor() {
    const connection = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
      maxRetriesPerRequest: null,
    });
    this.queue = new Queue('ocr', { connection });
  }

  async enqueue(councilId: string, dto: EnqueueInput) {
    const source = await prisma.source.findFirst({ where: { id: dto.sourceId, councilId } });
    if (!source) throw new NotFoundException('Source not found');

    const doc = await prisma.ocrDocument.create({
      data: {
        sourceId: dto.sourceId,
        pageId: dto.pageId ?? null,
        pipeline: dto.pipeline,
        modelVersion: 'pending',
        status: OcrStatus.PENDING,
      },
    });

    await this.queue.add(
      'ocr-run',
      { documentId: doc.id, councilId },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: 500,
        removeOnFail: 1000,
      },
    );

    return { jobId: doc.id, status: doc.status };
  }

  async getDocument(councilId: string, id: string) {
    const doc = await prisma.ocrDocument.findFirst({
      where: { id, source: { councilId } },
      include: { regions: { orderBy: { readOrder: 'asc' } }, source: true },
    });
    if (!doc) throw new NotFoundException('OCR document not found');
    return doc;
  }

  async reviewRegion(councilId: string, id: string, reviewedText: string) {
    const region = await prisma.ocrRegion.findFirst({
      where: { id, document: { source: { councilId } } },
    });
    if (!region) throw new NotFoundException('Region not found');

    return prisma.ocrRegion.update({
      where: { id },
      data: { reviewedText, reviewedAt: new Date() },
    });
  }
}
