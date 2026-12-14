import type { Task, TaskStatus } from './task.types.js';

export abstract class TasksRepository {
    abstract create(task: Task): Promise<Task>;
    abstract findById(id: string): Promise<Task | null>;
    abstract findByTechnicianId(technicianId: string): Promise<Task[]>;
    abstract findByRequestId(requestId: string): Promise<Task[]>;
    abstract findAll(): Promise<Task[]>;
    abstract updateStatus(id: string, status: TaskStatus): Promise<Task | null>;
}
