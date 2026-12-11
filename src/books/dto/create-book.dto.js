import { Transform, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

export class CreateBookDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Judul buku wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  title;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(150, { message: 'Penulis maksimal 150 karakter' })
  author;

  @IsOptional()
  @Transform(trim)
  @IsString()
  publisher;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Tahun terbit harus berupa angka' })
  year;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Stok harus berupa angka' })
  @Min(0, { message: 'Stok minimal 0' })
  stock;
}
