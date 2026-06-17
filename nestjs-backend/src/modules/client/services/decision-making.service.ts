import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DecisionMaking } from '../entities/decision-making.entity';
import { Client } from '../entities/client.entity';
import { CreateDecisionMakingDto } from '../dto/client.dto';

@Injectable()
export class DecisionMakingService {
  constructor(
    @InjectRepository(DecisionMaking)
    private readonly dmRepository: Repository<DecisionMaking>,
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
  ) {}

  /**
   * Upsert (Create or update) decision making parameters for a client
   */
  async upsert(clientId: string, dto: CreateDecisionMakingDto): Promise<DecisionMaking> {
    const client = await this.clientRepository.findOne({ where: { id: clientId } });
    if (!client || client.status === 'deleted') {
      throw new NotFoundException(`Không tìm thấy khách hàng với ID: ${clientId}`);
    }

    let dm = await this.dmRepository.findOne({ where: { clientId: client.id } });

    const fieldsToUpdate: any = {
      ...dto,
      effectiveDate: dto.effectiveDate ? new Date(dto.effectiveDate) : null,
    };

    if (dm) {
      Object.assign(dm, fieldsToUpdate);
    } else {
      dm = this.dmRepository.create({
        ...fieldsToUpdate,
        clientId: client.id,
      });
    }

    return await this.dmRepository.save(dm);
  }
}
