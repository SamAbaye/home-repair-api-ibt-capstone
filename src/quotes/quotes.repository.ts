import type { Quote, QuoteStatus } from "./quote.types.js";

export abstract class QuotesRepository {
    abstract create(quote: Quote): Promise<Quote>;
    abstract findById(id: string): Promise<Quote | null>;
    abstract findByRequestId(requestId: string): Promise<Quote[]>;
    abstract findByTechnicianId(technicianId: string): Promise<Quote[]>;
    abstract updateStatus(id: string, status: QuoteStatus): Promise<Quote | null>;
}