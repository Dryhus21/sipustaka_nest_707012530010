import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

export class RegisterDto {
    @Transform(trim)
    @IsString({ message: 'Nama harus berupa teks' })
    @IsNotEmpty({ message: 'Nama wajib diisi' })
    @MaxLength(100, { message: 'Nama maksimal 100 karakter' })
    name;

    @Transform(trim)
    @IsEmail({}, { message: 'Email tidak valid' })
    email;

    @IsString({ message: 'Password harus berupa teks' })
    @IsNotEmpty({ message: 'Password wajib diisi' })
    @MinLength(8, { message: 'Password minimal 8 karakter' })
    password;
}
