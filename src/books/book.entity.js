import {
    Column,
    CreateDateColumn,
    Entity,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { Loan } from '../loans/loan.entity';

@Entity('books')
export class Book {
    @PrimaryGeneratedColumn({ type: 'int' })
    id;

    @Column({ type: 'varchar', length: 200 })
    judul;

    @Column({ type: 'varchar', length: 150 })
    penulis;

    @Column({ type: 'varchar', length: 150 })
    penerbit;

    @Column({ type: 'int' })
    tahun_terbit;

    @Column({ type: 'int', default: 0 })
    stok;

    // Lokasi file di server tidak perlu dikirim ke client
    @Column({ type: 'varchar', nullable: true })
    cover_path;

    @Column({ type: 'varchar', nullable: true })
    cover_name;

    @CreateDateColumn({ type: 'datetime' })
    created_at;

    @UpdateDateColumn({ type: 'datetime' })
    updated_at;

    @OneToMany(() => Loan, (loan) => loan.book)
    loans;
}
