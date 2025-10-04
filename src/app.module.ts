import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TasksModule } from './modules/tasks/tasks.module';
import { OutboxModule } from './modules/outbox/outbox.module';
import { PrismaService } from './infrastructure/prisma.service';

@Module({
  imports: [CqrsModule, TasksModule, OutboxModule],
  providers: [PrismaService],
})
export class AppModule {}
