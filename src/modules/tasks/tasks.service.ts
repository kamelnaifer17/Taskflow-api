import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaTaskRepository } from './repositories/prisma-task.repository';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { CommandBus } from '@nestjs/cqrs';
import { CreateTaskCommand } from './cqrs/commands/create-task.command';

@Injectable()
export class TasksService {
  constructor(private readonly repo: PrismaTaskRepository, private readonly commandBus: CommandBus) {}

  create(dto: CreateTaskDto) {
    return this.commandBus.execute(new CreateTaskCommand(dto));
  }

  findAll(filter: { projectId?: string }) {
    return this.repo.findAll(filter);
  }

  async findOne(id: string) {
    const t = await this.repo.findById(id);
    if (!t) throw new NotFoundException('Task not found');
    return t;
  }

  update(id: string, dto: UpdateTaskDto) {
    return this.repo.update(id, dto);
  }

  remove(id: string) {
    return this.repo.delete(id);
  }
}
