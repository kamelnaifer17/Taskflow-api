import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { PrismaTaskRepository } from './repositories/prisma-task.repository';
import { CqrsModule } from '@nestjs/cqrs';
import { CreateTaskHandler } from './cqrs/handlers/create-task.handler';
import { TaskCreatedEventHandler } from './cqrs/handlers/task-created.handler';
import { TaskSagas } from './cqrs/sagas/task.saga';
import { PrismaService } from '../../infrastructure/prisma.service';

@Module({
  imports: [CqrsModule],
  controllers: [TasksController],
  providers: [
    TasksService,
    PrismaService,
    PrismaTaskRepository,
    CreateTaskHandler,
    TaskCreatedEventHandler,
    TaskSagas
  ],
})
export class TasksModule {}
