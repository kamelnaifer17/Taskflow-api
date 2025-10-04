import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import { PrismaService } from '../../infrastructure/prisma.service';

@Injectable()
export class OutboxService {
  constructor(private readonly prisma: PrismaService) {}

  // publish unpublished outbox entries to a bull queue for a separate publisher process
  async publishUnpublished() {
    const entries = await this.prisma.outbox.findMany({ where: { published: false }, take: 100 });
    if (entries.length === 0) return 0;
    const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379');
    const queue = new Queue('outbox-publish', { connection });
    for (const e of entries) {
      await queue.add('publish', { id: e.id, type: e.type, payload: e.payload });
    }
    await connection.quit();
    return entries.length;
  }
}
