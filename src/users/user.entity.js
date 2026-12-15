import {
    Column,
    CreateDateColumn,
    Entity,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { Loan } from '../loans/loan.entity';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn({ type: 'int' })
    id;

    @Column({ type: 'varchar', length: 100 })
    name;

    @Column({ type: 'varchar', unique: true })
    email;

    // Hash bcrypt, tidak ikut terambil kecuali diminta secara eksplisit
    @Column({ type: 'varchar', select: false })
    password;

    @CreateDateColumn({ type: 'datetime' })
    created_at;

    @UpdateDateColumn({ type: 'datetime' })
    updated_at;

    @OneToMany(() => Loan, (loan) => loan.user)
    loans;
}
