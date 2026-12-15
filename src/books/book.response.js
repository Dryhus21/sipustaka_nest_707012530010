// Bentuk JSON buku yang dibaca aplikasi ReactJS
export function toBookResponse(book) {
    if (!book) {
        return null;
    }

    const appUrl = process.env.APP_URL || 'http://localhost:3000';

    return {
        id: book.id,
        judul: book.judul,
        penulis: book.penulis,
        penerbit: book.penerbit,
        tahun_terbit: book.tahun_terbit,
        stok: book.stok,
        cover_name: book.cover_name ?? null,
        cover_url: book.cover_path
            ? `${appUrl}/api/books/${book.id}/cover`
            : null,
        created_at: book.created_at,
        updated_at: book.updated_at,
    };
}
