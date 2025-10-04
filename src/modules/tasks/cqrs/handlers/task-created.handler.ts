import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { TaskCreatedEvent } from '../events/task-created.event';
import { Queue } from 'bullmq';
import IORedis from 'ioredis';

@EventsHandler(TaskCreatedEvent)
export class TaskCreatedEventHandler implements IEventHandler<TaskCreatedEvent> {
  async handle(event: TaskCreatedEvent) {
    // If assignee exists, schedule a reminder job
    const task = event.task;
    if (!task.assigneeId) return;

    const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379');
    const queue = new Queue('task-reminders', { connection });

    // schedule delayed job for 48 hours
    await queue.add('reminder', { taskId: task.id }, { delay: 48 * 3600 * 1000 });
    await connection.quit();
  }
}
