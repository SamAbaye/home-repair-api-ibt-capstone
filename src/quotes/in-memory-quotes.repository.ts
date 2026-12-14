import { Injectable } from '@nestjs/common';
import type { Quote, QuoteStatus } from './quote.types.js';
import { QuotesRepository } from './quotes.repository.js';

@Injectable()
export class InMemoryQuotesRepository implements QuotesRepository {
    private readonly quotes = new Map<string, Quote>();

    async create(quote: Quote): Promise<Quote> {
        const savedQuote = { ...quote };
        this.quotes.set(savedQuote.id, savedQuote);
        return { ...savedQuote };
    }
    async findById(id: string): Promise<Quote | null> {
        const quote = this.quotes.get(id);
        return quote ? { ...quote } : null;
    }
    async findByRequestId(requestId: string): Promise<Quote[]> {
        return Array.from(this.quotes.values())
        .filter((quote) => quote.requestId === requestId)
        .map((quote) => ({ ...quote }));
    }
    async findByTechnicianId(technicianId: string): Promise<Quote[]> {
        return Array.from(this.quotes.values())
            .filter((quote) => quote.technicianId === technicianId)
            .map((quote) => ({ ...quote }));
    }
    async updateStatus(
            id: string,
            status: QuoteStatus,
        ): Promise<Quote | null> {
            const quote = this.quotes.get(id);
        
            if (!quote) {
            return null;
            }
        
            const updatedQuote = { ...quote, status };
            this.quotes.set(id, updatedQuote);
        
            return { ...updatedQuote };
    }
}