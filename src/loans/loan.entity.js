import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { Book } from '../books/book.entity';
import { User } from '../users/user.entity';

@Entity('loans')
export class Loan {
    @PrimaryGeneratedColumn({ type: 'int' })
    id;

    @Column({ name: 'book_id', type: 'int' })
    book_id;

    @Column({ name: 'user_id', type: 'int' })
    user_id;

    @Column({ type: 'date' })
    tanggal_pinjam;

    @Column({ type: 'date', nullable: true })
    tanggal_kembali;

    @Column({ type: 'varchar', length: 20, default: 'Dipinjam' })
    status;

    @CreateDateColumn({ type: 'datetime' })
    created_at;

    @UpdateDateColumn({ type: 'datetime' })
    updated_at;

    @ManyToOne(() => Book, (book) => book.loans, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'book_id' })
    book;

    @ManyToOne(() => User, (user) => user.loans, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user;
}
