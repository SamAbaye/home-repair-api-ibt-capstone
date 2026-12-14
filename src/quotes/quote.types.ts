export type QuoteStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface Quote {
    id: string;
    requestId: string;
    technicianId: string;
    amount: number;
    message: string;
    status: QuoteStatus;
    createdAt: Date;
}