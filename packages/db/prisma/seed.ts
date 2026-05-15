/**
 * Seed dữ liệu mẫu để dev/demo có cây phả hệ thật trông được.
 *
 * Dòng họ mẫu: Nguyễn Phúc — Huế (3 đời thuỷ tổ → cháu).
 * KHÔNG bao giờ commit dữ liệu thật của khách hàng vào seed.
 */
import { PrismaClient, Sex, Certainty, SourceKind, UserRole } from '@prisma/client';
import { createHash } from 'node:crypto';

const prisma = new PrismaClient();

function normalize(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd');
}

async function main() {
  const council = await prisma.clanCouncil.upsert({
    where: { slug: 'nguyen-phuc-hue-demo' },
    update: {},
    create: {
      slug: 'nguyen-phuc-hue-demo',
      name: 'Hội đồng gia tộc Nguyễn Phúc — Huế (DEMO)',
      originProvinceCode: '46',
      plan: 'standard',
      contactEmail: 'demo@giapha.ai',
    },
  });

  const clan = await prisma.clan.upsert({
    where: {
      councilId_surname_lineageMid_branchName: {
        councilId: council.id,
        surname: 'Nguyễn',
        lineageMid: 'Phúc',
        branchName: 'Đại tôn',
      },
    },
    update: {},
    create: {
      councilId: council.id,
      surname: 'Nguyễn',
      lineageMid: 'Phúc',
      branchName: 'Đại tôn',
      historyNotes: 'Dữ liệu DEMO — không phải gia phả thật.',
    },
  });

  const founder = await prisma.person.create({
    data: {
      councilId: council.id,
      clanId: clan.id,
      surname: 'Nguyễn',
      lineageMid: 'Phúc',
      givenName: 'Tổ',
      fullNameNormalized: normalize('Nguyễn Phúc Tổ'),
      sex: Sex.MALE,
      birthDateRaw: 'Tự Đức năm thứ 22',
      birthDateSolar: new Date('1869-01-01'),
      birthCertainty: Certainty.SUSPECTED,
      deathDateSolar: new Date('1932-04-15'),
      deathCertainty: Certainty.PROBABLE,
      generation: 1,
      titles: ['Cử nhân Hán học'],
      isLiving: false,
    },
  });

  await prisma.clan.update({
    where: { id: clan.id },
    data: { founderPersonId: founder.id },
  });

  const son = await prisma.person.create({
    data: {
      councilId: council.id,
      clanId: clan.id,
      surname: 'Nguyễn',
      lineageMid: 'Phúc',
      generationalMid: 'Văn',
      givenName: 'An',
      fullNameNormalized: normalize('Nguyễn Phúc Văn An'),
      sex: Sex.MALE,
      fatherId: founder.id,
      birthOrder: 1,
      birthDateSolar: new Date('1895-06-12'),
      birthCertainty: Certainty.CONFIRMED,
      deathDateSolar: new Date('1968-11-03'),
      deathCertainty: Certainty.CONFIRMED,
      generation: 2,
      isLiving: false,
    },
  });

  const grandson = await prisma.person.create({
    data: {
      councilId: council.id,
      clanId: clan.id,
      surname: 'Nguyễn',
      lineageMid: 'Phúc',
      generationalMid: 'Đức',
      givenName: 'Minh',
      fullNameNormalized: normalize('Nguyễn Phúc Đức Minh'),
      sex: Sex.MALE,
      fatherId: son.id,
      birthOrder: 1,
      birthDateSolar: new Date('1925-02-20'),
      birthCertainty: Certainty.CONFIRMED,
      generation: 3,
      isLiving: true,
    },
  });

  // `lineagePath` (ltree) không được Prisma type sinh ra do là Unsupported,
  // ta set qua $executeRawUnsafe sau khi insert.
  await prisma.$executeRawUnsafe(
    `UPDATE "Person" SET "lineagePath" = '1'::ltree WHERE id = $1::uuid`,
    founder.id,
  );
  await prisma.$executeRawUnsafe(
    `UPDATE "Person" SET "lineagePath" = '1.1'::ltree WHERE id = $1::uuid`,
    son.id,
  );
  await prisma.$executeRawUnsafe(
    `UPDATE "Person" SET "lineagePath" = '1.1.1'::ltree WHERE id = $1::uuid`,
    grandson.id,
  );

  await prisma.source.create({
    data: {
      councilId: council.id,
      clanId: clan.id,
      kind: SourceKind.CLAN_BOOK,
      title: 'Sổ họ Nguyễn Phúc — chép tay 1923 (DEMO)',
      recordedBy: 'Cụ Nguyễn Phúc Bửu Long',
      recordedAt: 'Khải Định năm thứ 8',
    },
  });

  await prisma.user.upsert({
    where: { councilId_email: { councilId: council.id, email: 'truongho@demo.giapha.ai' } },
    update: {},
    create: {
      councilId: council.id,
      email: 'truongho@demo.giapha.ai',
      fullName: 'Cụ Trưởng Họ (DEMO)',
      role: UserRole.TRUONG_HO,
      passwordHash: createHash('sha256').update('demo-not-secure').digest('hex'),
    },
  });

  console.log('✅ Seeded:', { council: council.slug, persons: 3, sources: 1 });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
