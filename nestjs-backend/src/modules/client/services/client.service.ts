import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Like } from 'typeorm';
import { Client } from '../entities/client.entity';
import { Representative } from '../entities/representative.entity';
import { MajorShareholder } from '../entities/major-shareholder.entity';
import { DecisionMaking } from '../entities/decision-making.entity';
import { CreateClientDto, UpdateClientDto } from '../dto/client.dto';

@Injectable()
export class ClientService {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Complete transactional creation of a client with relations (representatives, major shareholders, and decision making)
   */
  async create(dto: CreateClientDto, userId?: string): Promise<Client> {
    // Check if client code is already taken to fail fast
    const existing = await this.clientRepository.findOne({ where: { clientCode: dto.clientCode } });
    if (existing) {
      throw new BadRequestException(`Mã khách hàng '${dto.clientCode}' đã tồn tại trên hệ thống.`);
    }

    return await this.dataSource.transaction(async (manager) => {
      // 1. Create client instance
      const client = manager.create(Client, {
        clientCode: dto.clientCode,
        fullName: dto.fullName,
        type: dto.type,
        taxCode: dto.taxCode,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
        industry: dto.industry,
        notes: dto.notes,
        status: dto.status || 'active',
        relationshipManagerId: dto.relationshipManagerId,
        createdBy: userId,
        updatedBy: userId,
      });

      const savedClient = await manager.save(client);

      // 2. Save representatives if provided
      if (dto.representatives && dto.representatives.length > 0) {
        const reps = dto.representatives.map((r) => {
          return manager.create(Representative, {
            ...r,
            clientId: savedClient.id,
            idIssueDate: r.idIssueDate ? new Date(r.idIssueDate) : null,
            startDate: r.startDate ? new Date(r.startDate) : null,
            endDate: r.endDate ? new Date(r.endDate) : null,
          });
        });
        savedClient.representatives = await manager.save(reps);
      } else {
        savedClient.representatives = [];
      }

      // 3. Save major shareholders if provided
      if (dto.majorShareholders && dto.majorShareholders.length > 0) {
        const shareholders = dto.majorShareholders.map((sh) => {
          return manager.create(MajorShareholder, {
            ...sh,
            clientId: savedClient.id,
          });
        });
        savedClient.majorShareholders = await manager.save(shareholders);
      } else {
        savedClient.majorShareholders = [];
      }

      // 4. Save decision making structure if provided
      if (dto.decisionMaking) {
        // Map representative names or IDs if matches can be made
        // But primarily persist raw structure details
        const dm = manager.create(DecisionMaking, {
          ...dto.decisionMaking,
          clientId: savedClient.id,
          effectiveDate: dto.decisionMaking.effectiveDate ? new Date(dto.decisionMaking.effectiveDate) : null,
        });
        savedClient.decisionMaking = await manager.save(dm);
      }

      return savedClient;
    });
  }

  /**
   * Fetch paginated list of clients with multi-dimensional filtering, search and sorting support
   */
  async findAll(
    limit = 10,
    skip = 0,
    code?: string,
    type?: string,
    status?: string,
    search?: string,
  ): Promise<[Client[], number]> {
    const qb = this.clientRepository.createQueryBuilder('client')
      .leftJoinAndSelect('client.representatives', 'representative')
      .leftJoinAndSelect('client.majorShareholders', 'shareholder')
      .leftJoinAndSelect('client.decisionMaking', 'decisionMaking');

    // Filter out logically deleted records from regular index (soft delete safeguard)
    qb.andWhere('client.status != :deletedStatus', { deletedStatus: 'deleted' });

    if (code) {
      qb.andWhere('client.clientCode = :code', { code });
    }

    if (type) {
      qb.andWhere('client.type = :type', { type });
    }

    if (status) {
      qb.andWhere('client.status = :status', { status });
    }

    if (search) {
      qb.andWhere(
        '(LOWER(client.fullName) LIKE LOWER(:search) OR LOWER(client.clientCode) LIKE LOWER(:search) OR LOWER(client.email) LIKE LOWER(:search))',
        { search: `%${search}%` },
      );
    }

    qb.orderBy('client.createdAt', 'DESC')
      .take(limit)
      .skip(skip);

    return await qb.getManyAndCount();
  }

  /**
   * Find single client detail with complete hydrated relations
   */
  async findOne(id: string): Promise<Client> {
    const client = await this.clientRepository.findOne({
      where: { id },
      relations: ['representatives', 'majorShareholders', 'decisionMaking'],
    });

    if (!client || client.status === 'deleted') {
      throw new NotFoundException(`Không tìm thấy khách hàng với mã ID: ${id}`);
    }

    return client;
  }

  /**
   * Find single client by code
   */
  async findByCode(code: string): Promise<Client> {
    const client = await this.clientRepository.findOne({
      where: { clientCode: code },
      relations: ['representatives', 'majorShareholders', 'decisionMaking'],
    });

    if (!client || client.status === 'deleted') {
      throw new NotFoundException(`Không tìm thấy khách hàng với mã code: ${code}`);
    }

    return client;
  }

  /**
   * Update client fields
   */
  async update(id: string, dto: UpdateClientDto, userId?: string): Promise<Client> {
    const client = await this.findOne(id);

    // If clientCode is modified, assert uniqueness
    if (dto.clientCode && dto.clientCode !== client.clientCode) {
      const dupe = await this.clientRepository.findOne({ where: { clientCode: dto.clientCode } });
      if (dupe) {
        throw new BadRequestException(`Không thể đổi mã sang '${dto.clientCode}' vì đã có khách hàng khác sử dụng.`);
      }
    }

    Object.assign(client, {
      ...dto,
      updatedBy: userId,
    });

    return await this.clientRepository.save(client);
  }

  /**
   * Client Soft Delete (setting status to 'deleted' as an audit safeguard)
   */
  async remove(id: string, userId?: string): Promise<Client> {
    const client = await this.findOne(id);
    client.status = 'deleted';
    client.updatedBy = userId;
    return await this.clientRepository.save(client);
  }
}
