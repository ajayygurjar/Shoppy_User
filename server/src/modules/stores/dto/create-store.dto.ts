import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateStoreDto {
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name: string;

  // left out, the slug is made from the name
  @IsOptional()
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
    message: 'slug can only have small letters, numbers and dashes',
  })
  @MaxLength(60)
  slug?: string;

  @IsOptional()
  @Matches(/^[a-z0-9]+([.-][a-z0-9]+)*$/, {
    message: 'domain must look like shop.example.com',
  })
  @MaxLength(120)
  domain?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  tagline?: string;

  @IsOptional()
  @IsEmail()
  supportEmail?: string;

  // every new store starts with one admin account
  @IsEmail()
  adminEmail: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  adminPassword: string;
}
