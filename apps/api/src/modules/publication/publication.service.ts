import { Injectable, NotFoundException } from '@nestjs/common';
import { Queue } from 'bullmq';
import { Redis } from 'ioredis';
import { prisma, PublicationStatus } from '@giapha/db';

const EDITION_PRICE_VND: Record<string, number> = {
  deluxe_leather: 2_500_000,         // /quyển, in bìa da mạ vàng
  standard_hardcover: 800_000,
  softcover: 280_000,
  a0_chart_only: 1_200_000,          // /tấm cây phả hệ A0 in cuộn
};

@Injectable()
export class PublicationService {
  private readonly queue: Queue;

  constructor() {
    const connection = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
      maxRetriesPerRequest: null,
    });
    this.queue = new Queue('publication-render', { connection });
  }

  list(councilId: string) {
    return prisma.publication.findMany({
      where: { councilId },
      orderBy: { createdAt: 'desc' },
    });
  }

  create(
    councilId: string,
    dto: { title: string; edition: string; copies: number },
  ) {
    const unit = EDITION_PRICE_VND[dto.edition] ?? 0;
    return prisma.publication.create({
      data: {
        councilId,
        title: dto.title,
        edition: dto.edition,
        copies: dto.copies,
        amountVnd: unit * dto.copies,
      },
    });
  }

  async enqueueRender(councilId: string, id: string) {
    const pub = await prisma.publication.findFirst({ where: { id, councilId } });
    if (!pub) throw new NotFoundException('Publication not found');

    await prisma.publication.update({
      where: { id },
      data: { status: PublicationStatus.RENDERING },
    });
    await this.queue.add(
      'render',
      { publicationId: id, councilId },
      { attempts: 2, removeOnComplete: 100, removeOnFail: 200 },
    );
    return { id, status: PublicationStatus.RENDERING };
  }
}
