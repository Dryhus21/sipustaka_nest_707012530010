import { Dependencies, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './user.entity';

@Injectable()
@Dependencies(getRepositoryToken(User))
export class UsersService {
    constructor(usersRepository) {
        this.usersRepository = usersRepository;
    }

    findByEmail(email) {
        return this.usersRepository
            .createQueryBuilder('user')
            .addSelect('user.password')
            .where('user.email = :email', { email })
            .getOne();
    }

    findById(id) {
        return this.usersRepository.findOne({ where: { id } });
    }

    create({ name, email, password }) {
        const user = this.usersRepository.create({ name, email, password });
        return this.usersRepository.save(user);
    }
}
