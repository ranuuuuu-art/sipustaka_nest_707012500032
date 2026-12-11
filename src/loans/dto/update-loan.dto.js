import { IsIn, IsOptional, IsString } from 'class-validator';

export class UpdateLoanDto {
  @IsOptional()
  @IsIn(['Dipinjam', 'Dikembalikan'], { message: 'Status harus Dipinjam atau Dikembalikan' })
  status;

  @IsOptional()
  @IsString()
  return_date;

  @IsOptional()
  @IsIn(['PATCH'])
  _method;
}
