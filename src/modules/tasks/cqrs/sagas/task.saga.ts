import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Saga, IEvent } from '@nestjs/cqrs';
import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { fromEvent, map, Observable } from 'rxjs';

@Injectable()
export class TaskSagas implements OnModuleInit, OnModuleDestroy {
  private worker!: Worker; 

  async onModuleInit() {
    const connection = new IORedis({
      host: process.env.REDIS_HOST || 'redis',
      port: Number(process.env.REDIS_PORT) || 6379,
      maxRetriesPerRequest: null, 
      enableReadyCheck: false,
    });

    this.worker = new Worker(
      'task-events',
      async (job) => {
        console.log(`Saga handling job ${job.id}`, job.data);
      },
      { connection },
    );

    this.worker.on('failed', (job, err) => {
      console.error(`Job ${job?.id} failed:`, err);
    });
  }

  async onModuleDestroy() {
    if (this.worker) {
      await this.worker.close();
    }
  }

  @Saga()
  taskCreatedSaga = (events$: Observable<IEvent>) =>
    events$.pipe(
      map((event) => {
        console.log('Saga received event:', event);
        return null;
      }),
    );
}
