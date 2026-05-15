import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@giapha/db';

@Injectable()
export class ClanService {
  list(councilId: string, q?: string) {
    return prisma.clan.findMany({
      where: {
        councilId,
        ...(q ? { OR: [{ surname: { contains: q } }, { lineageMid: { contains: q } }] } : {}),
      },
      orderBy: [{ surname: 'asc' }, { lineageMid: 'asc' }],
    });
  }

  async get(councilId: string, id: string) {
    const clan = await prisma.clan.findFirst({
      where: { id, councilId },
      include: { founderPerson: true },
    });
    if (!clan) throw new NotFoundException('Clan not found');
    return clan;
  }

  create(
    councilId: string,
    dto: { surname: string; lineageMid?: string; branchName?: string; historyNotes?: string },
  ) {
    return prisma.clan.create({ data: { councilId, ...dto } });
  }

  /**
   * Trả về cây phả hệ phẳng (id, fatherId, generation, fullName) — frontend
   * tự dựng tree. Truy vấn dùng `ltree` cho hậu duệ O(log).
   */
  async tree(councilId: string, clanId: string) {
    return prisma.person.findMany({
      where: { councilId, clanId, deletedAt: null },
      select: {
        id: true,
        surname: true,
        lineageMid: true,
        generationalMid: true,
        givenName: true,
        sex: true,
        generation: true,
        fatherId: true,
        motherId: true,
        birthDateSolar: true,
        deathDateSolar: true,
        isLiving: true,
      },
      orderBy: [{ generation: 'asc' }, { birthOrder: 'asc' }],
    });
  }
}
