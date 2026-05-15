import { z } from 'zod';

// Zod mirrors of the Prisma enums + DTOs the API exposes. Frontend imports
// these to get end-to-end type safety without depending on @prisma/client.

export const SexSchema = z.enum(['MALE', 'FEMALE', 'UNKNOWN']);
export type Sex = z.infer<typeof SexSchema>;

export const CertaintySchema = z.enum([
  'CONFIRMED',
  'PROBABLE',
  'SUSPECTED',
  'ORAL_ONLY',
  'UNKNOWN',
]);
export type Certainty = z.infer<typeof CertaintySchema>;

export const SourceKindSchema = z.enum([
  'CLAN_BOOK',
  'GRAVE_STONE',
  'HOANH_PHI_CAU_DOI',
  'SAC_PHONG',
  'CIVIL_RECORD',
  'ORAL_INTERVIEW',
  'PHOTO',
  'OTHER',
]);

export const OcrPipelineSchema = z.enum([
  'han_nom_calligraphy',
  'vi_modern_handwriting',
  'vi_typed',
]);

export const PersonCreateSchema = z.object({
  clanId: z.string().uuid(),
  surname: z.string().min(1).max(64),
  lineageMid: z.string().max(64).optional(),
  generationalMid: z.string().max(64).optional(),
  givenName: z.string().min(1).max(128),
  birthName: z.string().max(128).optional(),
  posthumousName: z.string().max(128).optional(),
  sex: SexSchema,
  birthOrder: z.number().int().optional(),
  birthDateSolar: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  birthDateRaw: z.string().optional(),
  deathDateSolar: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  fatherId: z.string().uuid().optional(),
  motherId: z.string().uuid().optional(),
  isLiving: z.boolean().optional(),
  biography: z.string().optional(),
});
export type PersonCreate = z.infer<typeof PersonCreateSchema>;

export const PersonTreeNodeSchema = z.object({
  id: z.string().uuid(),
  surname: z.string(),
  lineageMid: z.string().nullable(),
  generationalMid: z.string().nullable(),
  givenName: z.string(),
  sex: SexSchema,
  generation: z.number().int().nullable(),
  fatherId: z.string().uuid().nullable(),
  motherId: z.string().uuid().nullable(),
  birthDateSolar: z.string().nullable(),
  deathDateSolar: z.string().nullable(),
  isLiving: z.boolean(),
});
export type PersonTreeNode = z.infer<typeof PersonTreeNodeSchema>;
