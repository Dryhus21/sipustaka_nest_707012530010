import {
    Dependencies,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { existsSync } from 'node:fs';
import { extname } from 'node:path';
import { Book } from './book.entity';
import { toBookResponse } from './book.response';
import { deleteStoredFile, validateCoverSize } from './upload.config';

const MIME_TYPES = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
};

@Injectable()
@Dependencies(getRepositoryToken(Book))
export class BooksService {
    constructor(booksRepository) {
        this.booksRepository = booksRepository;
    }

    async findAll() {
        const books = await this.booksRepository.find({ order: { id: 'DESC' } });
        return books.map(toBookResponse);
    }

    async findOne(id) {
        return toBookResponse(await this.findEntity(id));
    }

    async create(dto, file) {
        validateCoverSize(file);

        const book = this.booksRepository.create({
            judul: dto.judul,
            penulis: dto.penulis,
            penerbit: dto.penerbit,
            tahun_terbit: dto.tahun_terbit,
            stok: dto.stok,
            ...(file ? this.coverFields(file) : {}),
        });

        return toBookResponse(await this.booksRepository.save(book));
    }

    async update(id, dto, file) {
        const book = await this.findEntity(id);
        const data = {
            judul: dto.judul ?? book.judul,
            penulis: dto.penulis ?? book.penulis,
            penerbit: dto.penerbit ?? book.penerbit,
            tahun_terbit: dto.tahun_terbit ?? book.tahun_terbit,
            stok: dto.stok ?? book.stok,
        };

        if (file) {
            validateCoverSize(file);
            // Sampul lama diganti dengan yang baru
            deleteStoredFile(book.cover_path);
            Object.assign(data, this.coverFields(file));
        } else if (String(dto.remove_cover) === '1') {
            // Sampul dihapus tanpa diganti
            deleteStoredFile(book.cover_path);
            data.cover_path = null;
            data.cover_name = null;
        }

        Object.assign(book, data);
        return toBookResponse(await this.booksRepository.save(book));
    }

    async remove(id) {
        const book = await this.findEntity(id);
        deleteStoredFile(book.cover_path);
        await this.booksRepository.remove(book);

        return { message: 'Buku berhasil dihapus' };
    }

    async findCover(id) {
        const book = await this.findEntity(id);

        if (!book.cover_path || !existsSync(book.cover_path)) {
            throw new NotFoundException('Sampul tidak ditemukan');
        }

        return {
            path: book.cover_path,
            name: book.cover_name || 'sampul',
            mime: MIME_TYPES[extname(book.cover_path).toLowerCase()] || 'application/octet-stream',
        };
    }

    // Mencari buku, jika tidak ada kirim 404
    async findEntity(id) {
        const bookId = Number(id);
        const book = Number.isInteger(bookId)
            ? await this.booksRepository.findOne({ where: { id: bookId } })
            : null;

        if (!book) {
            throw new NotFoundException('Buku tidak ditemukan');
        }

        return book;
    }

    coverFields(file) {
        return {
            cover_path: file.path.replace(/\\/g, '/'),
            cover_name: file.originalname,
        };
    }
}
