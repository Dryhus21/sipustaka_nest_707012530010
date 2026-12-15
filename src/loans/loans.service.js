import {
    Dependencies,
    ForbiddenException,
    Injectable,
    NotFoundException,
    UnprocessableEntityException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from '../books/book.entity';
import { toBookResponse } from '../books/book.response';
import { Loan } from './loan.entity';

function toLoanResponse(loan) {
    return {
        id: loan.id,
        book_id: loan.book_id,
        user_id: loan.user_id,
        tanggal_pinjam: loan.tanggal_pinjam,
        tanggal_kembali: loan.tanggal_kembali,
        status: loan.status,
        created_at: loan.created_at,
        updated_at: loan.updated_at,
        book: toBookResponse(loan.book),
    };
}

function dateValue(value) {
    return new Date(`${String(value).slice(0, 10)}T00:00:00`).getTime();
}

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book))
export class LoansService {
    constructor(loansRepository, booksRepository) {
        this.loansRepository = loansRepository;
        this.booksRepository = booksRepository;
    }

    async findAll(userId) {
        const loans = await this.loansRepository
            .createQueryBuilder('loan')
            .leftJoinAndSelect('loan.book', 'book')
            .where('loan.user_id = :userId', { userId: Number(userId) })
            .orderBy('loan.id', 'DESC')
            .getMany();

        return loans.map(toLoanResponse);
    }

    async create(userId, dto) {
        await this.ensureBookExists(dto.book_id);
        this.ensureDateOrder(dto.tanggal_pinjam, dto.tanggal_kembali);

        const loan = this.loansRepository.create({
            book_id: Number(dto.book_id),
            user_id: Number(userId),
            tanggal_pinjam: dto.tanggal_pinjam,
            tanggal_kembali: dto.tanggal_kembali ?? null,
            status: dto.status ?? 'Dipinjam',
        });

        await this.loansRepository.save(loan);
        return this.findOne(userId, loan.id);
    }

    async findOne(userId, id) {
        const loan = await this.findOwnedLoan(userId, id);
        return toLoanResponse(loan);
    }

    async update(userId, id, dto) {
        const loan = await this.findOwnedLoan(userId, id);

        if (dto.book_id !== undefined) {
            await this.ensureBookExists(dto.book_id);
            loan.book_id = Number(dto.book_id);
        }

        const tanggalPinjam = dto.tanggal_pinjam ?? loan.tanggal_pinjam;
        const tanggalKembali =
            dto.tanggal_kembali === undefined
                ? loan.tanggal_kembali
                : dto.tanggal_kembali;
        this.ensureDateOrder(tanggalPinjam, tanggalKembali);

        if (dto.tanggal_pinjam !== undefined) loan.tanggal_pinjam = dto.tanggal_pinjam;
        if (dto.tanggal_kembali !== undefined) {
            loan.tanggal_kembali = dto.tanggal_kembali;
        }
        if (dto.status !== undefined) loan.status = dto.status;

        await this.loansRepository.save(loan);
        return this.findOne(userId, id);
    }

    async remove(userId, id) {
        const loan = await this.findOwnedLoan(userId, id);
        await this.loansRepository.remove(loan);

        return { message: 'Peminjaman berhasil dihapus' };
    }

    // Hanya pemilik peminjaman yang boleh lanjut
    async findOwnedLoan(userId, id) {
        const loanId = Number(id);
        const loan = Number.isInteger(loanId)
            ? await this.loansRepository.findOne({
                  where: { id: loanId },
                  relations: { book: true },
              })
            : null;

        if (!loan) {
            throw new NotFoundException('Peminjaman tidak ditemukan');
        }

        if (Number(loan.user_id) !== Number(userId)) {
            throw new ForbiddenException(
                'Anda tidak memiliki izin untuk mengubah peminjaman ini',
            );
        }

        return loan;
    }

    async ensureBookExists(bookId) {
        const id = Number(bookId);
        const book = Number.isInteger(id)
            ? await this.booksRepository.findOne({ where: { id } })
            : null;

        if (!book) {
            throw new UnprocessableEntityException({
                message: 'Data yang dikirim tidak valid',
                errors: { book_id: ['Buku tidak ditemukan.'] },
            });
        }

        return book;
    }

    ensureDateOrder(tanggalPinjam, tanggalKembali) {
        if (!tanggalKembali) {
            return;
        }

        if (dateValue(tanggalKembali) < dateValue(tanggalPinjam)) {
            throw new UnprocessableEntityException({
                message: 'Data yang dikirim tidak valid',
                errors: {
                    tanggal_kembali: ['Tanggal kembali sebelum tanggal pinjam.'],
                },
            });
        }
    }
}
