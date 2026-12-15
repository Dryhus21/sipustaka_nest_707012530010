import {
    CanActivate,
    Dependencies,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { isTokenRevoked } from './token-blacklist';

@Injectable()
@Dependencies(JwtService)
export class JwtAuthGuard {
    constructor(jwtService) {
        this.jwtService = jwtService;
    }

    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const header = request.headers.authorization ?? '';

        if (!header.startsWith('Bearer ')) {
            throw new UnauthorizedException('Token tidak ditemukan');
        }

        const token = header.slice(7).trim();

        if (isTokenRevoked(token)) {
            throw new UnauthorizedException(
                'Token sudah tidak berlaku, silakan login kembali',
            );
        }

        try {
            // Payload token disimpan di request.user
            request.user = await this.jwtService.verifyAsync(token);
        } catch {
            throw new UnauthorizedException('Token tidak valid atau sudah kedaluwarsa');
        }

        request.token = token;
        return true;
    }
}
