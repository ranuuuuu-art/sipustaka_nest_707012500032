import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateBookDto {
  @IsOptional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Judul buku wajib diisi' })
  @MaxLength(200)
  title;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(150)
  author;

  @IsOptional()
  @Transform(trim)
  @IsString()
  publisher;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  year;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  stock;

  @IsOptional()
  @IsIn(['PATCH'])
  _method;

  @IsOptional()
  @IsIn(['0', '1'])
  remove_cover;
}
