import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { prisma, ContributionStatus } from '@giapha/db';

interface SubmitInput {
  kind: string;
  personId?: string;
  payload: Record<string, unknown>;
  reason?: string;
}

@Injectable()
export class ContributionService {
  list(councilId: string, status?: ContributionStatus) {
    return prisma.contribution.findMany({
      where: { councilId, ...(status ? { status } : {}) },
      orderBy: { createdAt: 'desc' },
    });
  }

  submit(councilId: string, userId: string, dto: SubmitInput) {
    return prisma.contribution.create({
      data: {
        councilId,
        userId,
        kind: dto.kind,
        personId: dto.personId ?? null,
        payload: dto.payload as never,
        reason: dto.reason ?? null,
      },
    });
  }

  async review(
    councilId: string,
    reviewerId: string,
    id: string,
    decision: 'APPROVED' | 'REJECTED',
    note?: string,
  ) {
    const c = await prisma.contribution.findFirst({ where: { id, councilId } });
    if (!c) throw new NotFoundException('Contribution not found');
    if (c.status !== ContributionStatus.PENDING) {
      throw new BadRequestException('Contribution already reviewed');
    }

    const updated = await prisma.contribution.update({
      where: { id },
      data: {
        status: decision === 'APPROVED' ? ContributionStatus.APPROVED : ContributionStatus.REJECTED,
        reviewedBy: reviewerId,
        reviewedAt: new Date(),
        reviewNote: note ?? null,
      },
    });

    if (decision === 'APPROVED') {
      // Apply payload to Person table.
      // TODO: implement per-kind appliers; mark MERGED after success.
    }

    return updated;
  }
}
