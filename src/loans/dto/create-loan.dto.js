import { Transform } from 'class-transformer';
import {
    IsDateString,
    IsIn,
    IsInt,
    IsNotEmpty,
    IsOptional,
} from 'class-validator';

const toNumber = ({ value }) =>
    value === '' || value === null || value === undefined ? value : Number(value);

export class CreateLoanDto {
    @Transform(toNumber)
    @IsInt({ message: 'Buku yang dipinjam wajib dipilih' })
    book_id;

    @IsNotEmpty({ message: 'Tanggal pinjam wajib diisi' })
    @IsDateString({}, { message: 'Tanggal pinjam harus berupa tanggal yang valid' })
    tanggal_pinjam;

    @IsOptional()
    @IsDateString({}, { message: 'Tanggal kembali harus berupa tanggal yang valid' })
    tanggal_kembali;

    @IsOptional()
    @IsIn(['Dipinjam', 'Dikembalikan'], {
        message: 'Status hanya boleh Dipinjam atau Dikembalikan',
    })
    status;
}
