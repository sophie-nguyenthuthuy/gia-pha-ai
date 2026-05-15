import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { Sex, Certainty } from '@giapha/db';

export class CreatePersonDto {
  @IsUUID() clanId!: string;

  @IsString() @MaxLength(64) surname!: string;
  @IsOptional() @IsString() @MaxLength(64) lineageMid?: string;
  @IsOptional() @IsString() @MaxLength(64) generationalMid?: string;
  @IsString() @MaxLength(128) givenName!: string;
  @IsOptional() @IsString() @MaxLength(128) birthName?: string;
  @IsOptional() @IsString() @MaxLength(128) posthumousName?: string;

  @IsEnum(Sex) sex!: Sex;
  @IsOptional() @IsInt() birthOrder?: number;

  @IsOptional() @IsString() birthDateRaw?: string;
  @IsOptional() @IsDateString() birthDateSolar?: string;
  @IsOptional() @IsString() birthDateLunar?: string;
  @IsOptional() @IsEnum(Certainty) birthCertainty?: Certainty;

  @IsOptional() @IsString() deathDateRaw?: string;
  @IsOptional() @IsDateString() deathDateSolar?: string;
  @IsOptional() @IsString() deathDateLunar?: string;
  @IsOptional() @IsEnum(Certainty) deathCertainty?: Certainty;

  @IsOptional() @IsUUID() fatherId?: string;
  @IsOptional() @IsUUID() motherId?: string;

  @IsOptional() @IsBoolean() isLiving?: boolean;
  @IsOptional() @IsString() biography?: string;
}

export class UpdatePersonDto {
  @IsOptional() @IsString() surname?: string;
  @IsOptional() @IsString() lineageMid?: string;
  @IsOptional() @IsString() generationalMid?: string;
  @IsOptional() @IsString() givenName?: string;
  @IsOptional() @IsString() birthName?: string;
  @IsOptional() @IsString() posthumousName?: string;
  @IsOptional() @IsEnum(Sex) sex?: Sex;
  @IsOptional() @IsInt() birthOrder?: number;
  @IsOptional() @IsDateString() birthDateSolar?: string;
  @IsOptional() @IsDateString() deathDateSolar?: string;
  @IsOptional() @IsUUID() fatherId?: string;
  @IsOptional() @IsUUID() motherId?: string;
  @IsOptional() @IsString() biography?: string;
}
