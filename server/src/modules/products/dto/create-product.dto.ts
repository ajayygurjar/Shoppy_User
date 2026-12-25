import {
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  title: string;

  @IsString()
  @MaxLength(2000)
  description: string;

  // price in paise: 1599 rupees is sent as 159900
  @IsInt()
  @Min(0)
  price: number;

  @IsUrl()
  imageUrl: string;

  @IsUUID()
  categoryId: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;
}
