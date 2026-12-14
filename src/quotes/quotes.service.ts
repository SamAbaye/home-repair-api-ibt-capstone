
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { QuotesRepository } from './quotes.repository.js';
import { RequestsService } from '../requests/requests.service.js';
import { CreateQuoteDto } from './dto/create-quote.dto.js';
import type { Quote } from './quote.types.js';
import { randomUUID } from 'node:crypto';
import { NotificationsService } from '../notifications/notifications.service.js';
@Injectable()
export class QuotesService {
    constructor(
        private readonly quotesRepository: QuotesRepository, 
        private readonly requestService: RequestsService,
        private readonly notifications: NotificationsService,
    ) 
        {}

        async createQuote(
            requestId: string, 
            technicianId: string, 
            data: CreateQuoteDto): Promise<Quote>{
            const request = await this.requestService.getRequestById(requestId)

            if (request.status !== 'OPEN') {
                throw new ConflictException(
                'This repair request is not open for quotes',
                );
            }
            const existingQuotes =
                await this.quotesRepository.findByRequestId(requestId);
            
            const alreadyQuoted = existingQuotes.some(
                (quote) => quote.technicianId === technicianId,
            );

            if (alreadyQuoted) {
                throw new ConflictException(
                    'You have already submitted a quote for this request',
                );
            }

            const quote: Quote = {
                id: randomUUID(),
                requestId,
                technicianId,
                amount: data.amount,
                message: data.message,
                status: 'PENDING',
                createdAt: new Date(),
            };
            const savedQuote = await this.quotesRepository.create(quote);

            this.notifications.notifyUser(request.homeownerId, {
                type: 'NEW_QUOTE',
                message:
                    'A technician submitted a quote for your repair request.',
                data: { requestId, quoteId: savedQuote.id },
            });

            return savedQuote;
        }
        async getQuotesForMyRequest(
            requestId: string,
            homeownerId: string,
        ): Promise<Quote[]> {
            await this.requestService.getMyRequestById(requestId, homeownerId);
            return this.quotesRepository.findByRequestId(requestId);
        }

            getMyQuotes(technicianId: string): Promise<Quote[]> {
            return this.quotesRepository.findByTechnicianId(technicianId);
        }
        async rejectQuote(
            quoteId: string, 
            homeownerId: string
        ): Promise<Quote>{
                const quote = await this.quotesRepository.findById(quoteId);
                
                if (!quote) {
                    throw new NotFoundException('Quote not found');
                }
                await this.requestService.getMyRequestById(
                    quote.requestId,
                    homeownerId
                )
                
                if (quote.status !== 'PENDING') {
                    throw new ConflictException(
                        'Only pending quotes can be rejected',
                    );
                }
                const rejectedQuote = await this.quotesRepository.updateStatus(
                    quoteId,
                    'REJECTED'
                )
                if(!rejectedQuote){
                    throw new NotFoundException('Quote not found');
                }

            return rejectedQuote;
        }
        async acceptQuote(
            quoteId: string,
            homeownerId: string,
        ): Promise<Quote> {
            const quote = await this.quotesRepository.findById(quoteId);

            if(!quote){
                throw new NotFoundException('Quote not found');
            }
            const request = await this.requestService.getMyRequestById(
                quote.requestId,
                homeownerId
            );
            if(quote.status !== 'PENDING' || request.status !== 'OPEN'){
                throw new ConflictException(
                    'Only pending quotes for open requests can be accepted',
                );
            }
            const acceptedQuote = await this.quotesRepository.updateStatus(
                quoteId,
                'ACCEPTED'
            )
            if (!acceptedQuote) {
                throw new NotFoundException('Quote not found');
            }
            const otherQuotes = await this.quotesRepository.findByRequestId(quote.requestId);

            for(const otherQuote of otherQuotes){
                if(otherQuote.id !== quoteId && otherQuote.status === 'PENDING'){
                    await this.quotesRepository.updateStatus(otherQuote.id, 'REJECTED')
                }
            }
            await this.requestService.markRequestPending(request.id)
            this.notifications.notifyUser(quote.technicianId, {
                type: 'QUOTE_ACCEPTED',
                message: 'Your quote was accepted.',
                data: { requestId: quote.requestId, quoteId },
            });
            return acceptedQuote

        }
        async getQuoteById(id: string): Promise<Quote> {
            const quote = await this.quotesRepository.findById(id);
        
            if (!quote) {
            throw new NotFoundException('Quote not found');
            }
        
            return quote;
        }

}
