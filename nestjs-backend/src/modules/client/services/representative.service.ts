import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Representative } from '../entities/representative.entity';
import { Client } from '../entities/client.entity';
import { CreateRepresentativeDto, UpdateRepresentativeDto } from '../dto/client.dto';

@Injectable()
export class RepresentativeService {
  constructor(
    @InjectRepository(Representative)
    private readonly repRepository: Repository<Representative>,
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
  ) {}

  /**
   * Add new representative to client
   */
  async create(clientId: string, dto: CreateRepresentativeDto): Promise<Representative> {
    const client = await this.clientRepository.findOne({ where: { id: clientId } });
    if (!client || client.status === 'deleted') {
      throw new NotFoundException(`Không tìm thấy khách hàng với ID: ${clientId} để liên kết.`);
    }

    const representative = this.repRepository.create({
      ...dto,
      clientId: client.id,
      idIssueDate: dto.idIssueDate ? new Date(dto.idIssueDate) : null,
      startDate: dto.startDate ? new Date(dto.startDate) : null,
      endDate: dto.endDate ? new Date(dto.endDate) : null,
    });

    return await this.repRepository.save(representative);
  }

  /**
   * Update existing representative parameters
   */
  async update(repId: string, dto: UpdateRepresentativeDto): Promise<Representative> {
    const representative = await this.repRepository.findOne({ where: { id: repId } });
    if (!representative) {
      throw new NotFoundException(`Không tìm thấy thông tin người đại diện với ID: ${repId}`);
    }

    const fieldsToUpdate: any = { ...dto };
    if (dto.idIssueDate) fieldsToUpdate.idIssueDate = new Date(dto.idIssueDate);
    if (dto.startDate) fieldsToUpdate.startDate = new Date(dto.startDate);
    if (dto.endDate) fieldsToUpdate.endDate = new Date(dto.endDate);

    Object.assign(representative, fieldsToUpdate);
    return await this.repRepository.save(representative);
  }

  /**
   * Delete representative
   */
  async remove(repId: string): Promise<{ success: boolean; message: string }> {
    const representative = await this.repRepository.findOne({ where: { id: repId } });
    if (!representative) {
      throw new NotFoundException(`Không tìm thấy thông tin người đại diện với ID: ${repId}`);
    }

    await this.repRepository.remove(representative);
    return { success: true, message: 'Xóa người đại diện thành công.' };
  }
}
