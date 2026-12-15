import {
    ConflictException,
    Dependencies,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { revokeToken } from './token-blacklist';
import { UsersService } from '../users/users.service';

const publicUser = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
});

@Injectable()
@Dependencies(UsersService, JwtService)
export class AuthService {
    constructor(usersService, jwtService) {
        this.usersService = usersService;
        this.jwtService = jwtService;
    }

    async register(dto) {
        const existing = await this.usersService.findByEmail(dto.email);

        if (existing) {
            throw new ConflictException('Email sudah terdaftar');
        }

        const user = await this.usersService.create({
            name: dto.name,
            email: dto.email,
            password: await bcrypt.hash(dto.password, 10),
        });

        return {
            message: 'Registrasi berhasil',
            user: publicUser(user),
        };
    }

    async login(dto) {
        const user = await this.usersService.findByEmail(dto.email);
        const passwordMatch = user
            ? await bcrypt.compare(dto.password, user.password)
            : false;

        if (!user || !passwordMatch) {
            throw new UnauthorizedException('Email atau password salah');
        }

        const accessToken = await this.jwtService.signAsync({
            sub: user.id,
            email: user.email,
            name: user.name,
        });

        return {
            message: 'Login berhasil',
            token_type: 'Bearer',
            access_token: accessToken,
            user: publicUser(user),
        };
    }

    async me(userId) {
        const user = await this.usersService.findById(Number(userId));

        if (!user) {
            throw new UnauthorizedException('Pengguna tidak ditemukan');
        }

        return publicUser(user);
    }

    logout(token) {
        revokeToken(token);
        return { message: 'Logout berhasil' };
    }
}
