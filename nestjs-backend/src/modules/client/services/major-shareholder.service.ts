import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MajorShareholder } from '../entities/major-shareholder.entity';
import { Client } from '../entities/client.entity';
import { CreateMajorShareholderDto } from '../dto/client.dto';

@Injectable()
export class MajorShareholderService {
  constructor(
    @InjectRepository(MajorShareholder)
    private readonly shRepository: Repository<MajorShareholder>,
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
  ) {}

  /**
   * Add new major shareholder to client
   */
  async create(clientId: string, dto: CreateMajorShareholderDto): Promise<MajorShareholder> {
    const client = await this.clientRepository.findOne({ where: { id: clientId } });
    if (!client || client.status === 'deleted') {
      throw new NotFoundException(`Không tìm thấy khách hàng với ID: ${clientId} để liên kết.`);
    }

    const shareholder = this.shRepository.create({
      ...dto,
      clientId: client.id,
    });

    return await this.shRepository.save(shareholder);
  }

  /**
   * Remove major shareholder
   */
  async remove(shId: string): Promise<{ success: boolean; message: string }> {
    const shareholder = await this.shRepository.findOne({ where: { id: shId } });
    if (!shareholder) {
      throw new NotFoundException(`Không tìm thấy thông tin cổ đông với ID: ${shId}`);
    }

    await this.shRepository.remove(shareholder);
    return { success: true, message: 'Xóa cổ đông lớn thành công.' };
  }
}
