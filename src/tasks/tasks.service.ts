import {
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { QuotesService } from '../quotes/quotes.service.js';
import { RequestsService } from '../requests/requests.service.js';
import { TasksRepository } from './tasks.repository.js';
import type { Task } from './task.types.js';

@Injectable()
export class TasksService {
    constructor(
    private readonly tasksRepository: TasksRepository,
    private readonly quotesService: QuotesService,
    private readonly requestsService: RequestsService,
    ) {}

    async createFromAcceptedQuote(
    quoteId: string,
    technicianId: string,
    ): Promise<Task> {
    const quote = await this.quotesService.getQuoteById(quoteId);

    if (quote.status !== 'ACCEPTED' || quote.technicianId !== technicianId) {
        throw new NotFoundException('Accepted quote not found for this technician');
    }

    const existingTasks = await this.tasksRepository.findByRequestId(
        quote.requestId,
    );

    if (existingTasks.some((task) => task.quoteId === quoteId)) {
        throw new ConflictException('A task already exists for this quote');
    }

    return this.tasksRepository.create({
        id: randomUUID(),
        quoteId,
        requestId: quote.requestId,
        technicianId,
        status: 'SCHEDULED',
        createdAt: new Date(),
    });
    }

    getMyTasks(technicianId: string): Promise<Task[]> {
    return this.tasksRepository.findByTechnicianId(technicianId);
    }

    async getTasksForMyRequest(
    requestId: string,
    homeownerId: string,
    ): Promise<Task[]> {
    await this.requestsService.getMyRequestById(requestId, homeownerId);
    return this.tasksRepository.findByRequestId(requestId);
    }

    getAllTasks(): Promise<Task[]> {
    return this.tasksRepository.findAll();
    }

    async updateTaskStatus(
    taskId: string,
    technicianId: string,
    status: 'IN_PROGRESS' | 'COMPLETED',
    ): Promise<Task> {
    const task = await this.tasksRepository.findById(taskId);

    if (!task || task.technicianId !== technicianId) {
        throw new NotFoundException('Task not found');
    }

    const validTransition =
        (task.status === 'SCHEDULED' && status === 'IN_PROGRESS') ||
        (task.status === 'IN_PROGRESS' && status === 'COMPLETED');

    if (!validTransition) {
        throw new ConflictException('Invalid task status transition');
    }

    const updatedTask = await this.tasksRepository.updateStatus(taskId, status);

    if (!updatedTask) {
        throw new NotFoundException('Task not found');
    }

    if (status === 'COMPLETED') {
        await this.requestsService.markRequestClosed(task.requestId);
    }

    return updatedTask;
    }
}