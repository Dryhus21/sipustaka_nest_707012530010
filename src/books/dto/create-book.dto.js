import { Transform } from 'class-transformer';
import {
    IsInt,
    IsNotEmpty,
    IsString,
    Max,
    MaxLength,
    Min,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
const toNumber = ({ value }) =>
    value === '' || value === null || value === undefined ? value : Number(value);

export class CreateBookDto {
    @Transform(trim)
    @IsString({ message: 'Judul harus berupa teks' })
    @IsNotEmpty({ message: 'Judul buku wajib diisi' })
    @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
    judul;

    @Transform(trim)
    @IsString({ message: 'Nama penulis harus berupa teks' })
    @IsNotEmpty({ message: 'Nama penulis wajib diisi' })
    @MaxLength(150, { message: 'Nama penulis maksimal 150 karakter' })
    penulis;

    @Transform(trim)
    @IsString({ message: 'Nama penerbit harus berupa teks' })
    @IsNotEmpty({ message: 'Nama penerbit wajib diisi' })
    @MaxLength(150, { message: 'Nama penerbit maksimal 150 karakter' })
    penerbit;

    @Transform(toNumber)
    @IsInt({ message: 'Tahun terbit harus berupa angka' })
    @Min(1900, { message: 'Tahun terbit minimal 1900' })
    @Max(2100, { message: 'Tahun terbit maksimal 2100' })
    tahun_terbit;

    @Transform(toNumber)
    @IsInt({ message: 'Stok harus berupa angka' })
    @Min(0, { message: 'Stok tidak boleh kurang dari 0' })
    stok;
}
