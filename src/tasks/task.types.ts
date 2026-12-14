export type TaskStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';

export interface Task {
    id: string;
    quoteId: string;
    requestId: string;
    technicianId: string;
    status: TaskStatus;
    createdAt: Date;
}
