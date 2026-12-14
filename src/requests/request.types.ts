
export type RequestStatus = 'OPEN' | 'PENDING' | 'CLOSED'| 'CANCELLED';

export interface RepairRequest {
    id: string;
    homeownerId: string;
    title: string;
    description: string;
    category: string;
    location: string;
    status: RequestStatus;
    createdAt: Date;
}
