import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateLoanDto {
  @Type(() => Number)
  @IsInt({ message: 'ID buku tidak valid' })
  @IsNotEmpty({ message: 'Buku wajib dipilih' })
  book_id;

  @IsOptional()
  @IsString()
  borrow_date;

  @IsOptional()
  @IsString()
  return_date;
}
