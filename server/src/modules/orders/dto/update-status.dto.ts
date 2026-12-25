import { IsIn } from 'class-validator';

export class UpdateStatusDto {
  @IsIn(['PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'])
  status: 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
}
