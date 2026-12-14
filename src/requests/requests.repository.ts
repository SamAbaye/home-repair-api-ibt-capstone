import type { RepairRequest, RequestStatus } from "./request.types.js";

export abstract class RequestsRepository {
    abstract create(repairRequest: RepairRequest): Promise<RepairRequest>;
    abstract findById(id: string): Promise<RepairRequest | null>;
    abstract findByHomeownerId(homeownerId: string): Promise<RepairRequest[]>;
    abstract findAll(): Promise<RepairRequest[]>;
    abstract updateStatus(
        id: string,
        status: RequestStatus,
    ): Promise<RepairRequest | null>;
}