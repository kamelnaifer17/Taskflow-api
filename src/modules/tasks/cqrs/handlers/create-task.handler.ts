import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { CreateTaskCommand } from '../commands/create-task.command';
import { TaskCreatedEvent } from '../events/task-created.event';
import { PrismaService } from '../../../../infrastructure/prisma.service';

@CommandHandler(CreateTaskCommand)
export class CreateTaskHandler implements ICommandHandler<CreateTaskCommand> {
  constructor(private readonly prisma: PrismaService, private readonly eventBus: EventBus) {}

  async execute(command: CreateTaskCommand) {
    const dto = command.dto;
    const task = await this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description || null,
        projectId: dto.projectId || null,
        reporterId: dto.reporterId || null,
      },
    });

    // write to outbox table for reliable publishing
    await this.prisma.outbox.create({
      data: {
        aggregateId: task.id,
        type: 'TaskCreated',
        payload: { task },
      },
    });

    // publish domain event locally for in-process handlers
    this.eventBus.publish(new TaskCreatedEvent(task));

    return task;
  }
}
