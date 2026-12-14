    import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
    import { RequestsRepository } from './requests.repository.js';
    import type { RepairRequest } from './request.types.js';
    import { randomUUID } from 'node:crypto';

    @Injectable()
    export class RequestsService {
        constructor(private readonly requestRepository: RequestsRepository) {}

        async getMyRequestById(
            id: string,
            homeownerId: string,
        ): Promise<RepairRequest> {
            const request = await this.requestRepository.findById(id);
        
            if (!request || request.homeownerId !== homeownerId) {
            throw new NotFoundException('Repair request not found');
            }
        
            return request;
        }
        async getRequestById(id: string): Promise<RepairRequest> {
            const request = await this.requestRepository.findById(id);
            
            if (!request) {
                throw new NotFoundException('Repair request not found');
            }
        
            return request;
        }
        async createRequest(
                homeownerId: string,
                    data: {
                    title: string;
                    description: string;
                    category: string;
                    location: string;
                }): Promise<RepairRequest> {
                    const existingRequests =
                    await this.requestRepository.findByHomeownerId(homeownerId);

                    const isDuplicate = existingRequests.some(
                    (existing) =>
                        (existing.status === 'OPEN' ||
                        existing.status === 'PENDING') &&
                        existing.title.trim().toLowerCase() ===
                        data.title.trim().toLowerCase() &&
                        existing.description.trim().toLowerCase() ===
                        data.description.trim().toLowerCase() &&
                        existing.category.trim().toLowerCase() ===
                        data.category.trim().toLowerCase() &&
                        existing.location.trim().toLowerCase() ===
                        data.location.trim().toLowerCase(),
                    );

                    if (isDuplicate) {
                    throw new ConflictException(
                        'You already have this repair request open',
                    );
                    }
        
                    const request: RepairRequest = {
                        id: randomUUID(),
                        homeownerId,
                        title: data.title,
                        description: data.description,
                        category: data.category,
                        location: data.location,
                        status: 'OPEN',
                        createdAt: new Date(),
                    };
                    return this.requestRepository.create(request)
                }
                getMyRequests(homeownerId: string): Promise<RepairRequest[]>{
                    return this.requestRepository.findByHomeownerId(homeownerId)
                }

                
                getAllRequests(): Promise<RepairRequest[]> {
                    return this.requestRepository.findAll();
                }
                async cancelRequest(
                    id: string,
                    homeownerId: string,
                ): Promise<RepairRequest> {
                    const request = await this.getMyRequestById(id, homeownerId);
                
                    if (request.status === 'CLOSED' || request.status === 'CANCELLED') {
                        throw new ConflictException(
                        'A closed or cancelled request cannot be cancelled',
                    );
                    }
                
                    const cancelledRequest = await this.requestRepository.updateStatus(
                        id,
                        'CANCELLED',
                    );
                
                    if (!cancelledRequest) {
                        throw new NotFoundException('Repair request not found');
                    }
                
                    return cancelledRequest;
                }
                async markRequestPending(id: string): Promise<RepairRequest> {
                    const request = await this.getRequestById(id)

                    if(request.status !== 'OPEN'){
                        throw new ConflictException(
                            'Only open requests can become pending',
                        );
                    }
                    const updatedRequest = await this.requestRepository.updateStatus(
                        id,
                        'PENDING'
                    );
                    if(!updatedRequest){
                        throw new NotFoundException('Repair request not found');
                    }

                    return updatedRequest;
                }
                async markRequestClosed(id: string): Promise<RepairRequest> {
                    const request = await this.getRequestById(id);
                
                    if (request.status !== 'PENDING') {
                    throw new ConflictException('Only pending requests can be closed');
                    }
                
                    const updatedRequest = await this.requestRepository.updateStatus(
                    id,
                    'CLOSED',
                    );
                
                    if (!updatedRequest) {
                    throw new NotFoundException('Repair request not found');
                    }
                
                    return updatedRequest;
                }
}
