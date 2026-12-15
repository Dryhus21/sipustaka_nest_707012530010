import { Transform } from 'class-transformer';
import {
    IsDateString,
    IsIn,
    IsInt,
    IsOptional,
} from 'class-validator';

const toNumber = ({ value }) =>
    value === '' || value === null || value === undefined ? value : Number(value);

// Semua field opsional karena ReactJS hanya mengirim data yang berubah
export class UpdateLoanDto {
    @IsOptional()
    @Transform(toNumber)
    @IsInt({ message: 'Buku yang dipinjam wajib dipilih' })
    book_id;

    @IsOptional()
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
