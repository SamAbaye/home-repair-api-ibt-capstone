import { IsIn } from 'class-validator';

export class UpdateTaskStatusDto {
    @IsIn(['IN_PROGRESS', 'COMPLETED'])
    status!: 'IN_PROGRESS' | 'COMPLETED';
}
