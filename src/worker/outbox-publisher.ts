import 'reflect-metadata';
import { PrismaClient } from '@prisma/client';
import { Worker } from 'bullmq';
import IORedis from 'ioredis';

const prisma = new PrismaClient();

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379');

const worker = new Worker('outbox-publish', async job => {
  const { id, type, payload } = job.data;
  console.log('Publishing outbox', id, type);
  // Here you'd publish to external broker (Kafka/RabbitMQ). We'll simulate by marking published.
  await prisma.outbox.update({ where: { id }, data: { published: true } });
}, { connection });

worker.on('completed', job => console.log('Published outbox job', job.id));
worker.on('failed', (job, err) => console.error('Outbox job failed', job?.id, err));

process.on('SIGINT', async () => {
  await worker.close();
  await connection.quit();
  await prisma.$disconnect();
  process.exit(0);
});
