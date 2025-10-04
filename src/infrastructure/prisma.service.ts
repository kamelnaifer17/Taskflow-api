import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient {
  constructor() {
    super();
  }

  async onModuleInit() {
    let connected = false;
    while (!connected) {
      try {
        await this.$connect();
        connected = true;
      } catch (err) {
        console.log('Waiting for Postgres...');
        await new Promise(res => setTimeout(res, 1000));
      }
    }
  }
}
