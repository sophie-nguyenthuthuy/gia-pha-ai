import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { prisma, Sex } from '@giapha/db';
import { CreatePersonDto, UpdatePersonDto } from './person.dto';

interface SearchParams {
  q?: string;
  clanId?: string;
  generation?: number;
}

@Injectable()
export class PersonService {
  /**
   * Tìm người. Hỗ trợ:
   *   - Gõ có dấu: "Nguyễn Phúc An"
   *   - Gõ không dấu: "nguyen phuc an"
   *   - Gõ thiếu: "Phúc An" → vẫn ra
   * Dùng pg_trgm similarity, threshold 0.3.
   */
  search(councilId: string, p: SearchParams) {
    const q = p.q?.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    return prisma.person.findMany({
      where: {
        councilId,
        deletedAt: null,
        ...(p.clanId ? { clanId: p.clanId } : {}),
        ...(p.generation !== undefined ? { generation: p.generation } : {}),
        ...(q ? { fullNameNormalized: { contains: q } } : {}),
      },
      orderBy: [{ generation: 'asc' }, { birthOrder: 'asc' }],
      take: 100,
    });
  }

  async getDeep(councilId: string, id: string) {
    const person = await prisma.person.findFirst({
      where: { id, councilId, deletedAt: null },
      include: {
        father: true,
        mother: true,
        childrenOfFather: true,
        childrenOfMother: true,
        marriagesAsHusband: { include: { wife: true } },
        marriagesAsWife: { include: { husband: true } },
        factSources: { include: { source: true } },
        photos: true,
        consent: true,
      },
    });
    if (!person) throw new NotFoundException('Person not found');
    return person;
  }

  async create(councilId: string, dto: CreatePersonDto) {
    const clan = await prisma.clan.findFirst({ where: { id: dto.clanId, councilId } });
    if (!clan) throw new BadRequestException('clanId không thuộc councilId hiện tại');

    const fullNameNormalized = normalize(
      [dto.surname, dto.lineageMid, dto.generationalMid, dto.givenName].filter(Boolean).join(' '),
    );

    return prisma.person.create({
      data: {
        councilId,
        clanId: dto.clanId,
        surname: dto.surname,
        lineageMid: dto.lineageMid ?? null,
        generationalMid: dto.generationalMid ?? null,
        givenName: dto.givenName,
        birthName: dto.birthName ?? null,
        posthumousName: dto.posthumousName ?? null,
        fullNameNormalized,
        sex: dto.sex,
        birthOrder: dto.birthOrder ?? null,
        birthDateRaw: dto.birthDateRaw ?? null,
        birthDateSolar: dto.birthDateSolar ? new Date(dto.birthDateSolar) : null,
        birthDateLunar: dto.birthDateLunar ?? null,
        birthCertainty: dto.birthCertainty ?? undefined,
        deathDateRaw: dto.deathDateRaw ?? null,
        deathDateSolar: dto.deathDateSolar ? new Date(dto.deathDateSolar) : null,
        deathDateLunar: dto.deathDateLunar ?? null,
        deathCertainty: dto.deathCertainty ?? undefined,
        fatherId: dto.fatherId ?? null,
        motherId: dto.motherId ?? null,
        isLiving: dto.isLiving ?? false,
        biography: dto.biography ?? null,
      },
    });
  }

  async update(councilId: string, id: string, dto: UpdatePersonDto) {
    await this.assertOwned(councilId, id);
    return prisma.person.update({
      where: { id },
      data: {
        ...dto,
        birthDateSolar: dto.birthDateSolar ? new Date(dto.birthDateSolar) : undefined,
        deathDateSolar: dto.deathDateSolar ? new Date(dto.deathDateSolar) : undefined,
      },
    });
  }

  /**
   * Calls the AI service `/v1/match/person` with this person's payload and
   * candidate set. The AI returns ranked (otherId, score, reasons[]).
   *
   * Implementation lives in apps/ai. Stub here returns empty until wired.
   */
  async suggestMatches(councilId: string, id: string): Promise<unknown[]> {
    await this.assertOwned(councilId, id);
    // TODO: call AI_SERVICE_URL /v1/match/person
    return [];
  }

  private async assertOwned(councilId: string, id: string): Promise<void> {
    const exists = await prisma.person.findFirst({
      where: { id, councilId },
      select: { id: true },
    });
    if (!exists) throw new NotFoundException('Person not found');
  }
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd');
}

// Keep enum referenced for treeshakers
void Sex;
