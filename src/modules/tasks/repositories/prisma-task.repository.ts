import { Injectable } from '@nestjs/common';
import { CreateTaskDto } from '../dto/create-task.dto';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { PrismaService } from '../../../infrastructure/prisma.service';

@Injectable()
export class PrismaTaskRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description || null,
        projectId: dto.projectId || null,
        reporterId: dto.reporterId || null,
      },
    });
  }

  async findAll(filter: { projectId?: string }) {
    return this.prisma.task.findMany({ where: { projectId: filter.projectId || undefined } });
  }

  async findById(id: string) {
    return this.prisma.task.findUnique({ where: { id } });
  }

  async update(id: string, dto: UpdateTaskDto) {
    return this.prisma.task.update({ where: { id }, data: { ...dto } as any });
  }

  async delete(id: string) {
    return this.prisma.task.delete({ where: { id } });
  }
}
