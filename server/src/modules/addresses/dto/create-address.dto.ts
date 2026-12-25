import {
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateAddressDto {
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  line1: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  line2?: string;

  @IsString()
  @MaxLength(60)
  city: string;

  @IsString()
  @MaxLength(60)
  state: string;

  @Matches(/^\d{6}$/, { message: 'pincode must be 6 digits' })
  pincode: string;

  @Matches(/^\d{10}$/, { message: 'phone must be 10 digits' })
  phone: string;
}
