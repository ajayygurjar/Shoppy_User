import { IsIn, IsUUID } from 'class-validator';

export class CreateOrderDto {
  @IsUUID()
  addressId: string;

  @IsIn(['COD', 'ONLINE'])
  paymentMethod: 'COD' | 'ONLINE';
}
