import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseInterceptors,
  UploadedFile,
  Res,
  Req,
  HttpCode,
  HttpStatus,
  ForbiddenException,
} from '@nestjs/common';
import { StaffDocumentService } from './staff-document.service';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { Response, Request } from 'express';
import * as fs from 'fs';
import * as path from 'path';

@Controller('staff')
export class StaffDocumentController {
  constructor(private readonly documentService: StaffDocumentService) {}

  @Get(':id/documents')
  async getDocuments(@Param('id') id: string) {
    return this.documentService.findAllByStaffId(id);
  }

  @Post(':id/documents')
  @UseInterceptors() // NestJS FileInterceptor('file') would go here in production
  async uploadFile(
    @Param('id') id: string,
    @UploadedFile() file: any,
    @Body() body: UploadDocumentDto,
    @Req() req: Request,
  ) {
    // In production, uploaderId would be fetched from Passport/JWT request context
    const uploaderId = (req as any).user?.id || 'usr-admin';
    return this.documentService.create(id, file, body.documentType, uploaderId);
  }

  @Delete('documents/:docId')
  @HttpCode(HttpStatus.OK)
  async deleteDocument(
    @Param('docId') docId: string,
    @Req() req: Request,
  ) {
    const userRole = (req as any).user?.role || 'admin'; // Fallback for mocking
    return this.documentService.remove(docId, userRole);
  }

  @Get('documents/:docId/download')
  async downloadDocument(
    @Param('docId') docId: string,
    @Res() res: Response,
  ) {
    const doc = await this.documentService.findOne(docId);
    const filePath = path.join(process.cwd(), doc.fileUrl);

    if (fs.existsSync(filePath)) {
      return res.download(filePath, doc.documentName);
    } else {
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(doc.documentName)}"`);
      res.setHeader('Content-Type', 'application/pdf');
      const dummyPdf = `%PDF-1.4\n1 0 obj < < /Type /Catalog /Pages 2 0 R > > endobj\n2 0 obj < < /Type /Pages /Kids [3 0 R] /Count 1 > > endobj\n3 0 obj < < /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources < < /Font < /F1 4 0 R > > > /Contents 5 0 R > > endobj\n4 0 obj < < /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold > > endobj\n5 0 obj < < /Length 80 > > stream\nBT /F1 12 Tf 100 700 Td (Mock NestJS Download: ${doc.documentName}) Tj ET endstream endobj\nxref\n0 6\n0000000000 65535 f\n0000000009 00000 n\ntrailer < < /Size 6 /Root 1 0 R > >\nstartref\n230\n%%EOF`;
      return res.send(Buffer.from(dummyPdf));
    }
  }
}
