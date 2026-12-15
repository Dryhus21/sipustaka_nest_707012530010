import {
    Bind,
    Body,
    Controller,
    Delete,
    Dependencies,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post,
    Res,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { resolve } from 'node:path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { validationPipe } from '../common/validation.pipe';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { coverFileOptions } from './upload.config';

@Controller('books')
@Dependencies(BooksService)
export class BooksController {
    constructor(booksService) {
        this.booksService = booksService;
    }

    // Daftar dan detail buku boleh dibuka tanpa token
    @Get()
    index() {
        return this.booksService.findAll();
    }

    @Get(':id/cover')
    @Bind(Param('id'), Res())
    async cover(id, response) {
        const cover = await this.booksService.findCover(id);

        response.setHeader('Content-Type', cover.mime);
        response.setHeader(
            'Content-Disposition',
            `inline; filename="${encodeURIComponent(cover.name)}"`,
        );
        return response.sendFile(resolve(cover.path));
    }

    @Get(':id')
    @Bind(Param('id'))
    show(id) {
        return this.booksService.findOne(id);
    }

    @Post()
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('cover', coverFileOptions))
    @Bind(Body(validationPipe(CreateBookDto)), UploadedFile())
    store(body, file) {
        return this.booksService.create(body, file);
    }

    // Dipakai ReactJS: POST /api/books/:id dengan _method=PATCH
    @Post(':id')
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('cover', coverFileOptions))
    @Bind(Param('id'), Body(validationPipe(UpdateBookDto)), UploadedFile())
    updateFromForm(id, body, file) {
        return this.booksService.update(id, body, file);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard)
    @Bind(Param('id'), Body(validationPipe(UpdateBookDto)))
    update(id, body) {
        return this.booksService.update(id, body);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @Bind(Param('id'))
    destroy(id) {
        return this.booksService.remove(id);
    }
}
