import { ApiBearerAuth } from '@nestjs/swagger';
import {
    Body,
    Controller,
    Get,
    Param,
    Patch,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorator/roles.decorator.js';
import { CreateQuoteDto } from './dto/create-quote.dto.js';
import { QuotesService } from './quotes.service.js';

type AuthenticatedRequest = Request & {
    user: { sub: string };
};

@ApiBearerAuth()
@Controller('quotes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class QuotesController {
    constructor(private readonly quotesService: QuotesService) {}

    @Post(':requestId')
    @Roles('TECHNICIAN')
    create(
    @Param('requestId') requestId: string,
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateQuoteDto,
    ) {
    return this.quotesService.createQuote(requestId, request.user.sub, dto);
    }

    @Get('mine')
    @Roles('TECHNICIAN')
    getMine(@Req() request: AuthenticatedRequest) {
    return this.quotesService.getMyQuotes(request.user.sub);
    }

    @Get('request/:requestId')
    @Roles('HOMEOWNER')
    getForRequest(
    @Param('requestId') requestId: string,
    @Req() request: AuthenticatedRequest,
    ) {
    return this.quotesService.getQuotesForMyRequest(
        requestId,
        request.user.sub,
    );
    }

    @Patch(':quoteId/accept')
    @Roles('HOMEOWNER')
    accept(
    @Param('quoteId') quoteId: string,
    @Req() request: AuthenticatedRequest,
    ) {
    return this.quotesService.acceptQuote(quoteId, request.user.sub);
    }

    @Patch(':quoteId/reject')
    @Roles('HOMEOWNER')
    reject(
    @Param('quoteId') quoteId: string,
    @Req() request: AuthenticatedRequest,
    ) {
    return this.quotesService.rejectQuote(quoteId, request.user.sub);
    }
}