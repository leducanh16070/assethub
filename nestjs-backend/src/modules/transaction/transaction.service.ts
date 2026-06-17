import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from './transaction.entity';
import { CreateTransactionDto, ApproveTransactionDto } from './transaction.dto';

@Injectable()
export class TransactionService {
  constructor(
    @InjectRepository(Transaction)
    private readonly txRepository: Repository<Transaction>,
  ) {}

  async findAll(projectId?: string, status?: string): Promise<Transaction[]> {
    const qb = this.txRepository.createQueryBuilder('tx');
    
    if (projectId) {
      qb.andWhere('tx.projectId = :projectId', { projectId });
    }
    
    if (status) {
      qb.andWhere('tx.status = :status', { status });
    }

    qb.orderBy('tx.createdAt', 'DESC');
    return await qb.getMany();
  }

  async findById(id: string): Promise<Transaction> {
    const tx = await this.txRepository.findOneBy({ id });
    if (!tx) {
      throw new NotFoundException('Không tìm thấy giao dịch yêu cầu.');
    }
    return tx;
  }

  async create(dto: CreateTransactionDto, creatorId: string): Promise<Transaction> {
    const existing = await this.txRepository.findOneBy({ referenceCode: dto.referenceCode });
    if (existing) {
      throw new ConflictException('Mã tham chiếu đối soát này đã tồn tại trên một giao dịch khác.');
    }

    const tx = this.txRepository.create({
      ...dto,
      status: 'pending',
      createdBy: creatorId,
    });

    return await this.txRepository.save(tx);
  }

  /**
   * Final approve / reject decisiion logs
   */
  async approve(id: string, dto: ApproveTransactionDto, approverId: string): Promise<Transaction> {
    const tx = await this.findById(id);

    if (tx.status !== 'pending') {
      throw new BadRequestException('Chỉ có thể phê duyệt hoặc bác bỏ các giao dịch đang ở trạng thái Chờ Duyệt (pending).');
    }

    if (tx.createdBy === approverId) {
      throw new BadRequestException('Mô hình kiểm soát tuân thủ (four-eyes principle): Người tạo giao dịch không được phép tự phê duyệt giao dịch.');
    }

    tx.status = dto.status;
    tx.approvedBy = approverId;
    tx.approvedAt = new Date();

    return await this.txRepository.save(tx);
  }
}
