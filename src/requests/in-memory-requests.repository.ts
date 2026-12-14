import { Injectable } from "@nestjs/common";
import type { RepairRequest, RequestStatus } from "./request.types.js";
import { RequestsRepository } from "./requests.repository.js";

@Injectable()
export class InMemoryRequestsRepository implements RequestsRepository {
    private readonly requests = new Map<string, RepairRequest>

    async create(request: RepairRequest): Promise<RepairRequest> {
            const savedRequest = { ...request };
            this.requests.set(savedRequest.id, savedRequest);
            return { ...savedRequest};
    }
    async findById(id: string): Promise<RepairRequest | null> {
        const request = this.requests.get(id);
        return request ? { ...request } : null;
    }

    async findByHomeownerId(homeownerId: string): Promise<RepairRequest[]> {
        return Array.from(this.requests.values())
        .filter((request) => request.homeownerId === homeownerId)
        .map((request) => ({ ...request }));
    }
    
    async findAll(): Promise<RepairRequest[]> {
        return Array.from(this.requests.values()).map((request) => ({
        ...request,
        }));
    }
    async updateStatus(
        id: string,
        status: RequestStatus,
    ): Promise<RepairRequest | null> {
        const request = this.requests.get(id);
    
        if (!request) {
        return null;
        }
    
        const updatedRequest = { ...request, status };
        this.requests.set(id, updatedRequest);
    
        return { ...updatedRequest };
    }
} 
