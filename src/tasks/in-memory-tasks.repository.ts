import { Injectable } from '@nestjs/common';
import type { Task, TaskStatus } from './task.types.js';
import { TasksRepository } from './tasks.repository.js';

@Injectable()
export class InMemoryTasksRepository implements TasksRepository {
    private readonly tasks = new Map<string, Task>();

    async create(task: Task): Promise<Task> {
        const savedTask = { ...task };
        this.tasks.set(savedTask.id, savedTask);
        return { ...savedTask };
    }

    async findById(id: string): Promise<Task | null> {
        const task = this.tasks.get(id);
        return task ? { ...task } : null;
    }

    async findByTechnicianId(technicianId: string): Promise<Task[]> {
        return Array.from(this.tasks.values())
        .filter((task) => task.technicianId === technicianId)
        .map((task) => ({ ...task }));
    }

    async findByRequestId(requestId: string): Promise<Task[]> {
        return Array.from(this.tasks.values())
        .filter((task) => task.requestId === requestId)
        .map((task) => ({ ...task }));
    }

    async findAll(): Promise<Task[]> {
        return Array.from(this.tasks.values()).map((task) => ({ ...task }));
    }

    async updateStatus(id: string, status: TaskStatus): Promise<Task | null> {
        const task = this.tasks.get(id);

        if (!task) {
        return null;
        }

        const updatedTask = { ...task, status };
        this.tasks.set(id, updatedTask);

        return { ...updatedTask };
    }
}
