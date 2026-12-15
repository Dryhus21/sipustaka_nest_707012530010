import {
    Bind,
    Body,
    Controller,
    Delete,
    Dependencies,
    Get,
    Param,
    Patch,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { validationPipe } from '../common/validation.pipe';
import { CreateLoanDto } from './dto/create-loan.dto';
import { UpdateLoanDto } from './dto/update-loan.dto';
import { LoansService } from './loans.service';

@Controller('loans')
@UseGuards(JwtAuthGuard)
@Dependencies(LoansService)
export class LoansController {
    constructor(loansService) {
        this.loansService = loansService;
    }

    @Get()
    @Bind(Req())
    index(request) {
        return this.loansService.findAll(request.user.sub);
    }

    @Post()
    @Bind(Req(), Body(validationPipe(CreateLoanDto)))
    store(request, body) {
        return this.loansService.create(request.user.sub, body);
    }

    @Get(':id')
    @Bind(Req(), Param('id'))
    show(request, id) {
        return this.loansService.findOne(request.user.sub, id);
    }

    @Patch(':id')
    @Bind(Req(), Param('id'), Body(validationPipe(UpdateLoanDto)))
    update(request, id, body) {
        return this.loansService.update(request.user.sub, id, body);
    }

    @Delete(':id')
    @Bind(Req(), Param('id'))
    destroy(request, id) {
        return this.loansService.remove(request.user.sub, id);
    }
}
