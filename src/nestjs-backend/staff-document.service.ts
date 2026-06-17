import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { StaffDocument } from './entities/staff-document.entity';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class StaffDocumentService {
  // Simulating TypeORM repository context
  private readonly uploadDir = path.join(process.cwd(), 'uploads', 'documents');
  private dbDocuments: StaffDocument[] = [];

  constructor() {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async findAllByStaffId(staffId: string): Promise<StaffDocument[]> {
    return this.dbDocuments.filter(d => d.staffId === staffId);
  }

  async create(
    staffId: string,
    file: any,
    documentType: string,
    uploadedBy: string,
  ): Promise<StaffDocument> {
    if (!file) {
      throw new Error('Vui lòng tải lên file hợp lệ.');
    }

    const newDoc = new StaffDocument();
    newDoc.id = 'doc-' + Date.now() + '-' + Math.random().toString(36).substring(4);
    newDoc.staffId = staffId;
    newDoc.documentName = file.originalname;
    newDoc.documentType = documentType;
    newDoc.fileUrl = `uploads/documents/${file.filename}`;
    newDoc.fileSize = file.size;
    newDoc.uploadedBy = uploadedBy;
    newDoc.createdAt = new Date();

    this.dbDocuments.push(newDoc);
    return newDoc;
  }

  async findOne(id: string): Promise<StaffDocument> {
    const doc = this.dbDocuments.find(d => d.id === id);
    if (!doc) {
      throw new NotFoundException('Không tìm thấy tài liệu yêu cầu.');
    }
    return doc;
  }

  async remove(id: string, currentUserRole: string): Promise<{ success: boolean }> {
    if (currentUserRole !== 'admin' && currentUserRole !== 'hr') {
      throw new ForbiddenException('Chỉ có quản trị viên (Admin/HR) mới có quyền xóa tài liệu của nhân sự.');
    }

    const doc = await this.findOne(id);
    const filePath = path.join(process.cwd(), doc.fileUrl);

    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.warn('Không thể xóa tệp vật lý:', err);
      }
    }

    this.dbDocuments = this.dbDocuments.filter(d => d.id !== id);
    return { success: true };
  }
}
