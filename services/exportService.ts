// services/exportService.ts
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import PdfPrinter from 'pdfmake';
import ExcelJS from 'exceljs';
import { db } from './db.ts';

const fontsDir = path.join(process.cwd(), 'uploads', 'fonts');

// Download and cache Vietnamese-compatible Roboto font
export async function ensureFontsExist() {
  if (!fs.existsSync(fontsDir)) {
    fs.mkdirSync(fontsDir, { recursive: true });
  }

  const fonts = {
    'Roboto-Regular.ttf': 'https://github.com/google/fonts/raw/main/ofl/roboto/static/Roboto-Regular.ttf',
    'Roboto-Bold.ttf': 'https://github.com/google/fonts/raw/main/ofl/roboto/static/Roboto-Bold.ttf'
  };

  for (const [filename, url] of Object.entries(fonts)) {
    const dest = path.join(fontsDir, filename);
    if (!fs.existsSync(dest)) {
      try {
        console.log(`Downloading font ${filename} from Google Fonts repository...`);
        const response = await axios({
          url,
          method: 'GET',
          responseType: 'stream'
        });
        const writer = fs.createWriteStream(dest);
        response.data.pipe(writer);
        await new Promise((resolve, reject) => {
          writer.on('finish', () => resolve(true));
          writer.on('error', (err) => reject(err));
        });
        console.log(`Font ${filename} downloaded successfully.`);
      } catch (err) {
        console.error(`Failed to download font ${filename}, fallback will be used:`, err);
      }
    }
  }
}

// Config pdfmake printer instance
export function getPdfPrinter() {
  const customRegular = path.join(fontsDir, 'Roboto-Regular.ttf');
  const customBold = path.join(fontsDir, 'Roboto-Bold.ttf');

  const hasCustomFonts = fs.existsSync(customRegular) && fs.existsSync(customBold);

  const fontConfig = {
    Roboto: {
      normal: hasCustomFonts ? customRegular : 'Helvetica',
      bold: hasCustomFonts ? customBold : 'Helvetica-Bold',
      italics: 'Helvetica-Oblique',
      bolditalics: 'Helvetica-BoldOblique'
    }
  };

  return new (PdfPrinter as any)(fontConfig);
}

// Format currency VND
export function formatCurrencyVND(value: number): string {
  if (value === undefined || value === null) return '0 đ';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
}

// Helper: Filter data based on front-end query states
export function filterReportData(reportType: string, filters: any): any[] {
  const search = (filters?.search || '').toString().trim().toLowerCase();

  switch (reportType) {
    case 'clients': {
      let list = db.clients.filter(c => !c.deletedAt);
      if (search) {
        list = list.filter(c => 
          (c.name || '').toLowerCase().includes(search) ||
          (c.code || '').toLowerCase().includes(search) ||
          (c.segment || '').toLowerCase().includes(search) ||
          (c.email || '').toLowerCase().includes(search) ||
          (c.phone || '').toLowerCase().includes(search)
        );
      }
      if (filters?.segment && filters.segment !== 'all') {
        list = list.filter(c => c.segment === filters.segment);
      }
      return list;
    }

    case 'assets': {
      let list = db.assets.filter(a => !a.deletedAt);
      if (search) {
        list = list.filter(a => 
          (a.name || '').toLowerCase().includes(search) ||
          (a.id || '').toLowerCase().includes(search) ||
          (a.type || '').toLowerCase().includes(search) ||
          (a.location || '').toLowerCase().includes(search) ||
          (a.owner || '').toLowerCase().includes(search)
        );
      }
      if (filters?.type && filters.type !== 'all') {
        list = list.filter(a => a.type === filters.type);
      }
      if (filters?.status && filters.status !== 'all') {
        list = list.filter(a => a.status === filters.status);
      }
      return list;
    }

    case 'transactions': {
      let list = db.transactions.filter(t => !t.deletedAt);
      if (search) {
        list = list.filter(t => 
          (t.notes || '').toLowerCase().includes(search) ||
          (t.id || '').toLowerCase().includes(search) ||
          (t.projectOrAsset || '').toLowerCase().includes(search) ||
          (t.executor || '').toLowerCase().includes(search)
        );
      }
      if (filters?.type && filters.type !== 'all') {
        list = list.filter(t => t.type === filters.type);
      }
      if (filters?.status && filters.status !== 'all') {
        list = list.filter(t => t.status === filters.status);
      }
      return list;
    }

    case 'staff': {
      let list = db.staff.filter(s => !s.deletedAt);
      if (search) {
        list = list.filter(s => 
          (s.name || '').toLowerCase().includes(search) ||
          (s.id || '').toLowerCase().includes(search) ||
          (s.role || '').toLowerCase().includes(search) ||
          (s.department || '').toLowerCase().includes(search) ||
          (s.email || '').toLowerCase().includes(search) ||
          (s.phone || '').toLowerCase().includes(search)
        );
      }
      if (filters?.department && filters.department !== 'all') {
        list = list.filter(s => s.department === filters.department);
      }
      return list;
    }

    case 'pnl': {
      // P&L list: can return monthlyPnL aggregated or raw
      let list = [...db.monthlyPnL];
      
      const clientId = filters?.clientId;
      const assetId = filters?.assetId;

      if (clientId) {
        let assetIds: string[] = [];
        if (clientId === 'vinh-thinh') {
          assetIds = ['ASSET-3129-VN'];
        } else if (clientId === 'elysium' || clientId === 'gia-toc-vinh-cuu' || clientId === 'elysium-family') {
          assetIds = ['ASSET-8829-VN'];
        } else if (clientId === 'phi-long') {
          assetIds = ['ASSET-3129-VN', 'ASSET-8829-VN'];
        } else {
          assetIds = ['ASSET-8829-VN', 'ASSET-3129-VN'];
        }
        list = list.filter(p => assetIds.includes(p.assetId));
      } else if (assetId) {
        list = list.filter(p => p.assetId === assetId);
      }

      // Format records nicely for drawing table
      return list.map((item, index) => {
        const asset = db.assets.find(a => a.id === item.assetId);
        const name = asset ? asset.name : (item.assetId === 'ASSET-8829-VN' ? 'The Penthouse - West Lake' : 'Biệt thự Quận 2');
        return {
          id: `PNL-${index + 1}`,
          assetName: name,
          month: item.month,
          revenue: item.revenue || item.income || 0,
          expense: item.expense || 0,
          profit: (item.revenue || item.income || 0) - (item.expense || 0),
          cashflow: item.cashflow || 0,
          margin: (item.revenue || item.income || 0) > 0 
            ? `${(((item.revenue || item.income || 0) - (item.expense || 0)) / (item.revenue || item.income || 0) * 100).toFixed(1)}%` 
            : '0%'
        };
      });
    }

    default:
      return [];
  }
}

// Generate Excel Report Buffer
export async function generateExcelReport(reportType: string, list: any[], columns?: string[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Báo cáo');

  // Set default font properties and row heights to prevent layout overlapping
  worksheet.properties.defaultRowHeight = 22;

  // Title Row
  let titleText = 'BÁO CÁO HỆ THỐNG PLUTUS';
  switch (reportType) {
    case 'clients': titleText = 'DANH SÁCH KHÁCH HÀNG THÀNH VIÊN VIP'; break;
    case 'assets': titleText = 'SỔ QUẢN TRỊ TÀI SẢN CHI TIẾT'; break;
    case 'transactions': titleText = 'NHẬT KÝ GIAO DỊCH PHÁT SINH'; break;
    case 'staff': titleText = 'DANH SÁCH NHÂN SỰ & QUY CHẾ HOA HỒNG'; break;
    case 'pnl': titleText = 'BÁO CÁO KẾT QUẢ HOẠT ĐỘNG KINH DOANH (P&L)'; break;
  }

  worksheet.mergeCells('A1:H1');
  const titleCell = worksheet.getCell('A1');
  titleCell.value = titleText;
  titleCell.font = { name: 'Arial', family: 4, size: 14, bold: true, color: { argb: 'FFFFFF' } };
  titleCell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: '0097A7' } // Core AssetHub Teal
  };
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
  worksheet.getRow(1).height = 40;

  // Metadata Row
  worksheet.mergeCells('A2:H2');
  const metaCell = worksheet.getCell('A2');
  metaCell.value = `Ngày xuất báo cáo: ${new Date().toLocaleDateString('vi-VN')} | Đơn vị: Đồng Việt Nam (VND)`;
  metaCell.font = { name: 'Arial', family: 4, size: 10, italic: true, color: { argb: '374151' } };
  metaCell.alignment = { horizontal: 'center', vertical: 'middle' };
  worksheet.getRow(2).height = 24;

  // Blank spacing row
  worksheet.getRow(3).height = 10;

  // Header column configuration
  let headers: { header: string; key: string; width: number }[] = [];

  if (reportType === 'clients') {
    headers = [
      { header: 'Mã KH', key: 'code', width: 15 },
      { header: 'Tên Khách Hàng', key: 'name', width: 30 },
      { header: 'Phân Khúc VIP', key: 'segment', width: 25 },
      { header: 'Hạn Mức Thư Tín', key: 'aum', width: 20 },
      { header: 'Mã Số Thuế', key: 'taxId', width: 18 },
      { header: 'Người Quản Lý (RM)', key: 'rm', width: 25 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Số Điện Thoại', key: 'phone', width: 18 }
    ];
  } else if (reportType === 'assets') {
    headers = [
      { header: 'Mã Tài Sản', key: 'id', width: 20 },
      { header: 'Tên Tài Sản', key: 'name', width: 35 },
      { header: 'Phân Hệ', key: 'type', width: 20 },
      { header: 'Định Giá (VND)', key: 'value', width: 25 },
      { header: 'Chủ Sở Hữu', key: 'owner', width: 25 },
      { header: 'Vị Trí', key: 'location', width: 40 },
      { header: 'Tỉ Lệ Trống (%)', key: 'occupancy', width: 18 },
      { header: 'Dòng Tiền NOI', key: 'noi', width: 23 }
    ];
  } else if (reportType === 'transactions') {
    headers = [
      { header: 'Mã Giao Dịch', key: 'id', width: 20 },
      { header: 'Ngày GD', key: 'date', width: 15 },
      { header: 'Loại GD', key: 'type', width: 15 },
      { header: 'Số Tiền (VND)', key: 'amount', width: 25 },
      { header: 'Tài Sản/Dự Án', key: 'projectOrAsset', width: 30 },
      { header: 'Người Thực Hiện', key: 'executor', width: 20 },
      { header: 'Trạng Thái', key: 'status', width: 15 },
      { header: 'Ghi Chú', key: 'notes', width: 35 }
    ];
  } else if (reportType === 'staff') {
    headers = [
      { header: 'Mã NV', key: 'id', width: 15 },
      { header: 'Họ Tên', key: 'name', width: 25 },
      { header: 'Bộ Phận', key: 'department', width: 25 },
      { header: 'Chức Danh', key: 'role', width: 25 },
      { header: 'Doanh Số', key: 'revenueCurrent', width: 18 },
      { header: 'Chỉ Tiêu Doanh Số', key: 'revenueTarget', width: 18 },
      { header: 'Hoa Hồng KPI', key: 'kpiBonus', width: 20 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Điện Thoại', key: 'phone', width: 18 }
    ];
  } else if (reportType === 'pnl') {
    headers = [
      { header: 'Mã KH/Tài Sản', key: 'id', width: 15 },
      { header: 'Chi Tiết Tài Sản', key: 'assetName', width: 35 },
      { header: 'Tháng', key: 'month', width: 15 },
      { header: 'Doanh Thu (VND)', key: 'revenue', width: 25 },
      { header: 'Chi Phí (VND)', key: 'expense', width: 25 },
      { header: 'Lợi Nhuận ròng', key: 'profit', width: 25 },
      { header: 'Biên Dòng Tiền (%)', key: 'margin', width: 20 }
    ];
  }

  // Filter columns if the user specified customized selections
  if (columns && columns.length > 0) {
    headers = headers.filter(h => columns.includes(h.key));
  }

  // Set worksheet columns with unicode Arial styling configuration
  worksheet.columns = headers.map(col => ({
    header: col.header,
    key: col.key,
    width: col.width,
    style: { font: { name: 'Arial', family: 4, size: 11 } }
  }));

  // Style Header Row (Row 4)
  const headerRow = worksheet.getRow(4);
  headerRow.height = 28;
  headerRow.eachCell((cell) => {
    cell.font = { name: 'Arial', family: 4, size: 11, bold: true, color: { argb: 'FFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '374151' } // Dark slate color
    };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: '9CA3AF' } },
      bottom: { style: 'medium', color: { argb: '111827' } },
      left: { style: 'thin', color: { argb: '9CA3AF' } },
      right: { style: 'thin', color: { argb: '9CA3AF' } }
    };
  });

  // Populate Row Items
  list.forEach((item) => {
    let rowData: any = {};
    if (reportType === 'clients') {
      rowData = {
        code: item.code || item.id,
        name: item.name,
        segment: item.segment,
        aum: typeof item.aum === 'number' ? formatCurrencyVND(item.aum) : (item.aumFormatted || '0 đ'),
        taxId: item.taxId || 'Chưa cung cấp',
        rm: item.rmManager || 'Hệ thống quản lý',
        email: item.email || 'N/A',
        phone: item.phone || 'N/A'
      };
    } else if (reportType === 'assets') {
      rowData = {
        id: item.id,
        name: item.name,
        type: item.typeLabel || item.type,
        value: typeof item.value === 'number' ? formatCurrencyVND(item.value) : item.value,
        owner: item.owner || 'N/A',
        location: item.location || 'N/A',
        occupancy: `${item.occupancyRate || 100}%`,
        noi: typeof item.noi === 'number' ? formatCurrencyVND(item.noi) : item.noi
      };
    } else if (reportType === 'transactions') {
      rowData = {
        id: item.id,
        date: item.date,
        type: item.type === 'expense' ? 'CHI PHÍ' : 'DOANH THU',
        amount: formatCurrencyVND(item.amount),
        projectOrAsset: item.projectOrAsset,
        executor: item.executor,
        status: item.status || 'Đã duyệt',
        notes: item.notes || ''
      };
    } else if (reportType === 'staff') {
      rowData = {
        id: item.id,
        name: item.name,
        department: item.department,
        role: item.role,
        revenueCurrent: item.revenueCurrent || '0 đ',
        revenueTarget: item.revenueTarget || '0 đ',
        kpiBonus: item.commissionStructure?.performanceBonus || '12%',
        email: item.email,
        phone: item.phone
      };
    } else if (reportType === 'pnl') {
      rowData = {
        id: item.id,
        assetName: item.assetName,
        month: item.month,
        revenue: formatCurrencyVND(item.revenue),
        expense: formatCurrencyVND(item.expense),
        profit: formatCurrencyVND(item.profit),
        margin: item.margin
      };
    }

    // Filter properties to match selected cols
    const finalRow: any = {};
    headers.forEach(h => {
      finalRow[h.key] = rowData[h.key];
    });

    const worksheetRow = worksheet.addRow(finalRow);
    worksheetRow.height = 24;
    worksheetRow.eachCell((cell) => {
      // Force Arial, family 4, size 11 for complete Unicode Vietnamese display security
      cell.font = { name: 'Arial', family: 4, size: 11 };
      cell.alignment = { vertical: 'middle', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: 'E5E7EB' } },
        bottom: { style: 'thin', color: { argb: 'E5E7EB' } },
        left: { style: 'thin', color: { argb: 'E5E7EB' } },
        right: { style: 'thin', color: { argb: 'E5E7EB' } }
      };
    });
  });

  // Export buffer as a fully compliant UTF-8 binary stream
  const bufferResult = await workbook.xlsx.writeBuffer();
  return Buffer.from(bufferResult);
}

// Generate PDF Report Buffer
export async function generatePdfReport(reportType: string, list: any[], columns?: string[]): Promise<Buffer> {
  const printer = getPdfPrinter();

  let titleText = 'BÁO CÁO HỆ THỐNG PHÂN TÍCH PLUTUS';
  switch (reportType) {
    case 'clients': titleText = 'DANH SÁCH KHÁCH HÀNG THÀNH VIÊN VIP'; break;
    case 'assets': titleText = 'SỔ CHI TIẾT DANH MỤC QUẢN TRỊ TÀI SẢN'; break;
    case 'transactions': titleText = 'SỔ CHI TIẾT NHẬT KÝ GIAO DỊCH'; break;
    case 'staff': titleText = 'DANH SÁCH BỘ PHẬN NHÂN SỰ TOÀN HỆ THỐNG'; break;
    case 'pnl': titleText = 'BÁO CÁO SỐ LIỆU DOANH THU & LỢI NHUẬT (P&L)'; break;
  }

  // Set-up table columns and widths
  let tableHeaders: string[] = [];
  let widths: string[] = [];
  let dataKeys: string[] = [];

  if (reportType === 'clients') {
    tableHeaders = ['Mã KH', 'Họ & Tên khách hàng', 'Phân khúc', 'AUM'];
    widths = ['15%', '45%', '25%', '15%'];
    dataKeys = ['code', 'name', 'segment', 'aum'];
  } else if (reportType === 'assets') {
    tableHeaders = ['Mã TS', 'Tên tài sản / Bất động sản', 'Phân Hệ', 'Định Giá'];
    widths = ['20%', '40%', '20%', '20%'];
    dataKeys = ['id', 'name', 'type', 'value'];
  } else if (reportType === 'transactions') {
    tableHeaders = ['Mã giao dịch', 'Ngày', 'Loại', 'Số Tiền (VND)', 'Chi tiết / Ghi chú'];
    widths = ['15%', '15%', '10%', '25%', '35%'];
    dataKeys = ['id', 'date', 'type', 'amount', 'notes'];
  } else if (reportType === 'staff') {
    tableHeaders = ['Mã NV', 'Họ Tên nhân sự', 'Phòng Ban / Chức Danh', 'Email'];
    widths = ['15%', '30%', '30%', '25%'];
    dataKeys = ['id', 'name', 'details', 'email'];
  } else if (reportType === 'pnl') {
    tableHeaders = ['Tháng', 'Chi tiết tài sản', 'Doanh thu', 'Chi phí', 'Lợi nhuận ròng'];
    widths = ['15%', '30%', '18%', '18%', '19%'];
    dataKeys = ['month', 'assetName', 'revenue', 'expense', 'profit'];
  }

  // Draw header row
  const tableBody: any[] = [
    tableHeaders.map((header) => ({
      text: header,
      bold: true,
      fillColor: '#374151',
      color: '#FFFFFF',
      alignment: 'center',
      fontSize: 9,
      margin: [4, 6, 4, 6]
    }))
  ];

  // Draw data rows
  list.forEach((item) => {
    let rowData: any = {};
    if (reportType === 'clients') {
      rowData = {
        code: item.code || item.id,
        name: item.name,
        segment: item.segment,
        aum: typeof item.aum === 'number' ? formatCurrencyVND(item.aum) : (item.aumFormatted || '0 đ')
      };
    } else if (reportType === 'assets') {
      rowData = {
        id: item.id,
        name: item.name,
        type: item.typeLabel || item.type,
        value: typeof item.value === 'number' ? formatCurrencyVND(item.value) : item.value
      };
    } else if (reportType === 'transactions') {
      rowData = {
        id: item.id,
        date: item.date,
        type: item.type === 'expense' ? 'CHI' : 'THU',
        amount: formatCurrencyVND(item.amount),
        notes: item.notes || ''
      };
    } else if (reportType === 'staff') {
      rowData = {
        id: item.id,
        name: item.name,
        details: `${item.department}\n[${item.role}]`,
        email: item.email
      };
    } else if (reportType === 'pnl') {
      rowData = {
        month: item.month,
        assetName: item.assetName,
        revenue: formatCurrencyVND(item.revenue),
        expense: formatCurrencyVND(item.expense),
        profit: formatCurrencyVND(item.profit)
      };
    }

    const rowCells = dataKeys.map((key) => {
      return {
        text: rowData[key] || '',
        alignment: (key === 'aum' || key === 'amount' || key === 'value' || key === 'revenue' || key === 'expense' || key === 'profit') ? 'right' : 'left',
        fontSize: 8,
        margin: [4, 4, 4, 4]
      };
    });

    tableBody.push(rowCells);
  });

  const docDefinition: any = {
    content: [
      {
        text: 'CÔNG TY QUẢN LÝ QUỸ & TÀI SẢN PLUTUS',
        style: 'subheader',
        color: '#0097A7',
        bold: true,
        fontSize: 10,
        margin: [0, 0, 0, 4]
      },
      {
        text: 'Đăng ký nghiệp vụ số: PL-9982-GLOBAL | Web: https://ai.studio/build',
        fontSize: 8,
        color: '#6B7280',
        margin: [0, 0, 0, 15]
      },
      {
        canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1.5, lineColor: '#0097A7' }]
      },
      {
        text: titleText,
        style: 'header',
        fontSize: 15,
        bold: true,
        alignment: 'center',
        margin: [0, 15, 0, 5]
      },
      {
        text: `Ngày lập: ${new Date().toLocaleDateString('vi-VN')} | Đơn vị tính: Đồng Việt Nam (VND)`,
        alignment: 'center',
        fontSize: 8,
        color: '#4B5563',
        italic: true,
        margin: [0, 0, 0, 20]
      },
      {
        table: {
          headerRows: 1,
          widths,
          body: tableBody
        },
        layout: {
          hLineWidth: (i: number, node: any) => (i === 0 || i === node.table.body.length) ? 1.5 : 0.5,
          vLineWidth: () => 0.5,
          hLineColor: (i: number, node: any) => (i === 0 || i === node.table.body.length) ? '#0097A7' : '#E5E7EB',
          vLineColor: () => '#E5E7EB'
        }
      },
      {
        text: '\n\n— Ghi chú báo cáo bảo mật hệ thống AssetHub —',
        fontSize: 7,
        italic: true,
        alignment: 'center',
        color: '#9CA3AF'
      }
    ],
    defaultStyle: {
      font: 'Roboto'
    }
  };

  const pdfDoc = printer.createPdfKitDocument(docDefinition);
  
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: any[] = [];
    pdfDoc.on('data', chunk => chunks.push(chunk));
    pdfDoc.on('end', () => resolve(Buffer.concat(chunks)));
    pdfDoc.on('error', err => reject(err));
    pdfDoc.end();
  });
}

// Generate Standard Client Assets & Structure Report PDF
export async function generateClientAssetPdfReport(clientId: string, fromDate: string, toDate: string): Promise<Buffer> {
  const printer = getPdfPrinter();
  
  // Find Client Detail from db
  const client = db.clients.find(x => x.id === clientId && !x.deletedAt) || {
    id: clientId,
    name: 'Khách hàng liên kết ' + clientId,
    code: 'KH-' + clientId.substring(0, 4).toUpperCase(),
    segment: 'ULTRA HIGH NET WORTH',
    aum: 15000000000,
    aumFormatted: '15.000.000.000 đ',
    legalProfile: {
      managerName: 'Nguyễn Quốc Lâm',
      verificationStatus: 'Đã xác minh (KYC Lvl 3)',
      compliancePct: 100
    }
  };

  // Find representatives or set matching fallback presets compatible with dynamic profile
  const reps = client.representatives && client.representatives.length > 0
    ? client.representatives
    : (client.id === 'vinh-thinh'
      ? [
          { fullName: 'Nguyễn Quốc Lâm', position: 'Chủ tịch HĐQT', isPrimaryDecisionMaker: true },
          { fullName: 'Trần Hoàng', position: 'Giám đốc Tài chính', isPrimaryDecisionMaker: false },
          { fullName: 'Phan Văn', position: 'Cố vấn Pháp lý', isPrimaryDecisionMaker: false }
        ]
      : (client.id === 'elysium' || client.id === 'gia-toc-vinh-cuu'
        ? [
            { fullName: 'Alexander Vĩnh Cửu', position: 'Chủ tộc (Head of Family)', isPrimaryDecisionMaker: true },
            { fullName: 'Elena Vĩnh Cửu', position: 'Trưởng ban Tài sản gia tộc', isPrimaryDecisionMaker: false },
            { fullName: 'Marcus Trương', position: 'Tổng Giám đốc MFO', isPrimaryDecisionMaker: false }
          ]
        : [
            { fullName: client.legalProfile?.managerName || 'Nguyễn Quốc Lâm', position: 'Đại diện Pháp luật', isPrimaryDecisionMaker: true }
          ]
      )
    );

  // Find shareholders or construct fallback presets
  const shareholders = client.majorShareholders && client.majorShareholders.length > 0
    ? client.majorShareholders
    : (client.id === 'vinh-thinh'
      ? [
          { shareholderName: 'Nguyễn Quốc Lâm', ownershipPercentage: 45, type: 'individual' },
          { shareholderName: 'V-Holdings Realty LLC', ownershipPercentage: 35, type: 'institution' },
          { shareholderName: 'Trần Hoàng', ownershipPercentage: 15, type: 'individual' },
          { shareholderName: 'Phan Văn', ownershipPercentage: 5, type: 'individual' }
        ]
      : (client.id === 'elysium' || client.id === 'gia-toc-vinh-cuu'
        ? [
            { shareholderName: 'Alexander Vĩnh Cửu', ownershipPercentage: 60, type: 'individual' },
            { shareholderName: 'Elysium International Trust', ownershipPercentage: 30, type: 'institution' },
            { shareholderName: 'Elena Vĩnh Cửu', ownershipPercentage: 10, type: 'individual' }
          ]
        : [
            { shareholderName: client.legalProfile?.managerName || 'Nguyễn Quốc Lâm', ownershipPercentage: 100, type: 'individual' }
          ]
      )
    );

  const uboName = client.id === 'elysium' || client.id === 'gia-toc-vinh-cuu' ? 'Alexander Vĩnh Cửu' : (client.legalProfile?.managerName || 'Nguyễn Quốc Lâm');

  // Resolve assets belonging to this client ID
  let assetIds: string[] = [];
  if (client.id === 'vinh-thinh') {
    assetIds = ['ASSET-3129-VN'];
  } else if (client.id === 'elysium' || client.id === 'gia-toc-vinh-cuu---elysium-' || client.id === 'gia-toc-vinh-cuu' || client.id === 'elysium-family') {
    assetIds = ['ASSET-8829-VN'];
  } else if (client.id === 'phi-long') {
    assetIds = ['ASSET-3129-VN', 'ASSET-8829-VN'];
  } else {
    // Falls back to available mock asset inventory
    assetIds = ['ASSET-8829-VN', 'ASSET-3129-VN'];
  }
  
  const clientAssets = db.assets.filter(a => assetIds.includes(a.id) && !a.deletedAt);

  const formatDateVN = (dStr: string) => {
    if (!dStr) return '';
    try {
      const d = new Date(dStr);
      return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
    } catch {
      return dStr;
    }
  };

  const periodFrom = formatDateVN(fromDate);
  const periodTo = formatDateVN(toDate);
  
  // Asset table rows
  const assetTableBody: any[][] = [
    [
      { text: 'Mã tài sản', bold: true, fillColor: '#0097A7', color: '#FFFFFF', alignment: 'center', fontSize: 9, margin: [4, 6, 4, 6] },
      { text: 'Tên tài sản & Phân hệ', bold: true, fillColor: '#0097A7', color: '#FFFFFF', alignment: 'center', fontSize: 9, margin: [4, 6, 4, 6] },
      { text: 'Người quản lý (PM)', bold: true, fillColor: '#0097A7', color: '#FFFFFF', alignment: 'center', fontSize: 9, margin: [4, 6, 4, 6] },
      { text: 'Ngày tiếp nhận', bold: true, fillColor: '#0097A7', color: '#FFFFFF', alignment: 'center', fontSize: 9, margin: [4, 6, 4, 6] },
      { text: 'Định giá trị (VND)', bold: true, fillColor: '#0097A7', color: '#FFFFFF', alignment: 'center', fontSize: 9, margin: [4, 6, 4, 6] }
    ]
  ];

  clientAssets.forEach((asset) => {
    const assetId = asset.id;
    const assetName = asset.name;
    const pmName = asset.team?.[0]?.name || 'Bộ phận quản lý';
    const recDate = assetId === 'ASSET-8829-VN' ? '12/01/2024' : (assetId === 'ASSET-3129-VN' ? '15/05/2024' : '01/10/2024');
    const valuation = formatCurrencyVND(asset.value || 0);

    assetTableBody.push([
      { text: assetId, alignment: 'center', fontSize: 8, margin: [4, 4, 4, 4] },
      { text: assetName, alignment: 'left', fontSize: 8, margin: [4, 4, 4, 4] },
      { text: pmName, alignment: 'left', fontSize: 8, margin: [4, 4, 4, 4] },
      { text: recDate, alignment: 'center', fontSize: 8, margin: [4, 4, 4, 4] },
      { text: valuation, alignment: 'right', fontSize: 8, margin: [4, 4, 4, 4] }
    ]);
  });

  // Structure map tree diagram text rendering
  let structureText = `[ HỆ THỐNG PHÁP LÝ & TÀI SẢN KHÁCH HÀNG: ${client.name.toUpperCase()} ]\n`;
  structureText += ` │\n`;
  structureText += ` ├─── [CƠ CẤU SỞ HỮU GIA TỘC & ĐƠN VỊ]\n`;
  structureText += ` │     ├─── THÀNH VIÊN HƯỞNG LỢI THỰC TẾ (UBO): ${uboName} (Kiểm soát tối cao)\n`;
  structureText += ` │     └─── CHỦ SỞ HỮU & CỔ ĐÔNG CHỦ CHỐT:\n`;
  shareholders.forEach((s, idx) => {
    const isLast = idx === shareholders.length - 1;
    structureText += ` │           ${isLast ? '└───' : '├───'} [${s.type === 'institution' ? 'Tổ chức' : 'Cá nhân'}] ${s.shareholderName} - Sở hữu ${s.ownershipPercentage}%\n`;
  });
  structureText += ` │\n`;
  structureText += ` ├─── [HỘI ĐỒNG QUẢN TRỊ & ỦY BAN PHÊ DUYỆT]\n`;
  reps.forEach((r, idx) => {
    const isLast = idx === reps.length - 1;
    structureText += ` │     ${isLast ? '└───' : '├───'} [${r.isPrimaryDecisionMaker ? 'Đại diện chính' : 'Thành viên'}] ${r.fullName} - ${r.position}\n`;
  });
  structureText += ` │\n`;
  structureText += ` └─── [DANH MỤC TÀI SẢN ỦY THÁC DƯỚI QUYỀN TRỰC TIẾP]\n`;
  clientAssets.forEach((a, idx) => {
    const isLast = idx === clientAssets.length - 1;
    structureText += `       ${isLast ? '└───' : '├───'} [${a.id}] ${a.name} (${formatCurrencyVND(a.value)})\n`;
  });

  // Build Document Definition
  const docDefinition: any = {
    content: [
      // Top decorative header line
      {
        text: 'CÔNG TY QUẢN LÝ QUỸ & TÀI SẢN PLUTUS',
        style: 'companyHeader',
        color: '#0097A7',
        bold: true,
        fontSize: 10,
        margin: [0, 0, 0, 2]
      },
      {
        text: 'Bộ phận Nghiệp vụ Gia tộc & Chuyên quản Ủy thác | GPKD số PL-9982-GLOBAL',
        fontSize: 8,
        color: '#6B7280',
        margin: [0, 0, 0, 10]
      },
      {
        canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1.5, lineColor: '#0097A7' }]
      },
      
      // Main Title
      {
        text: 'BÁO CÁO TÀI SẢN & CẤU TRÚC PHÁP LÝ CHUẨN',
        style: 'reportTitle',
        fontSize: 15,
        bold: true,
        color: '#374151',
        alignment: 'center',
        margin: [0, 15, 0, 4]
      },
      {
        text: `Kỳ báo cáo: Từ ngày ${periodFrom} Đến ngày ${periodTo}`,
        alignment: 'center',
        fontSize: 9,
        color: '#4B5563',
        italic: true,
        margin: [0, 0, 0, 15]
      },

      // Section 1: Client details
      { text: 'PHẦN I: THÔNG TIN KHÁCH HÀNG & PHÒNG GIA TỘC', style: 'sectionHeader', bold: true, fontSize: 10, color: '#0097A7', margin: [0, 10, 0, 6] },
      {
        table: {
          widths: ['25%', '25%', '25%', '25%'],
          body: [
            [
              { text: 'Mã khách hàng:', bold: true, fontSize: 8, color: '#374151', fillColor: '#F9FAFB', margin: [4, 4, 4, 4] },
              { text: client.code || client.id, fontSize: 8, margin: [4, 4, 4, 4] },
              { text: 'Tên đối tác VIP:', bold: true, fontSize: 8, color: '#374151', fillColor: '#F9FAFB', margin: [4, 4, 4, 4] },
              { text: client.name, fontSize: 8, bold: true, color: '#0097A7', margin: [4, 4, 4, 4] }
            ],
            [
              { text: 'Người đại diện pháp lý:', bold: true, fontSize: 8, color: '#374151', fillColor: '#F9FAFB', margin: [4, 4, 4, 4] },
              { text: reps[0]?.fullName || 'Nguyễn Quốc Lâm', fontSize: 8, margin: [4, 4, 4, 4] },
              { text: 'Phân khúc Khách hàng:', bold: true, fontSize: 8, color: '#374151', fillColor: '#F9FAFB', margin: [4, 4, 4, 4] },
              { text: client.segment || 'ULTRA HIGH NET WORTH', fontSize: 8, margin: [4, 4, 4, 4] }
            ],
            [
              { text: 'Trạng thái KYC:', bold: true, fontSize: 8, color: '#374151', fillColor: '#F9FAFB', margin: [4, 4, 4, 4] },
              { text: client.legalProfile?.verificationStatus || 'Đã xác minh (KYC Lvl 3)', fontSize: 8, color: '#10B981', bold: true, margin: [4, 4, 4, 4] },
              { text: 'Tổng tài sản quản lý (AUM):', bold: true, fontSize: 8, color: '#374151', fillColor: '#F9FAFB', margin: [4, 4, 4, 4] },
              { text: typeof client.aum === 'number' ? formatCurrencyVND(client.aum) : (client.aumFormatted || 'Chưa quy đổi'), fontSize: 8, bold: true, margin: [4, 4, 4, 4] }
            ]
          ]
        },
        layout: {
          hLineWidth: () => 0.5,
          vLineWidth: () => 0.5,
          hLineColor: () => '#E5E7EB',
          vLineColor: () => '#E5E7EB'
        }
      },

      // Section 2: Asset inventory list
      { text: 'PHẦN II: DANH MỤC TÀI SẢN ỦY THÁC & BAN QUẢN TRỊ DỰ ÁN', style: 'sectionHeader', bold: true, fontSize: 10, color: '#0097A7', margin: [0, 15, 0, 6] },
      {
        table: {
          headerRows: 1,
          widths: ['15%', '35%', '20%', '15%', '15%'],
          body: assetTableBody
        },
        layout: {
          hLineWidth: (i: number, node: any) => (i === 0 || i === node.table.body.length) ? 1.5 : 0.5,
          vLineWidth: () => 0.5,
          hLineColor: (i: number, node: any) => (i === 0 || i === node.table.body.length) ? '#0097A7' : '#E5E7EB',
          vLineColor: () => '#E5E7EB'
        }
      },

      // Section 3: Structure flow diagram
      { text: 'PHẦN III: SƠ ĐỒ CẤU TRÚC PHÁP LÝ, SỞ HỮU & RA QUYẾT ĐỊNH', style: 'sectionHeader', bold: true, fontSize: 10, color: '#0097A7', margin: [0, 15, 0, 6] },
      {
        text: 'Dưới đây là sơ đồ kết cấu pháp luật và cơ quản điều hành dòng vốn của gia tộc / tổ chức liên kết.',
        fontSize: 8,
        color: '#4B5563',
        italic: true,
        margin: [0, 0, 0, 6]
      },
      {
        margin: [0, 0, 0, 10],
        table: {
          widths: ['100%'],
          body: [
            [
              {
                text: structureText, 
                font: 'Roboto', 
                fontSize: 8.5, 
                lineHeight: 1.35, 
                color: '#111827',
                margin: [10, 10, 10, 10]
              }
            ]
          ]
        },
        layout: {
          hLineWidth: () => 0.5,
          vLineWidth: () => 0.5,
          hLineColor: () => '#D1D5DB',
          vLineColor: () => '#D1D5DB'
        }
      },

      // Section 4: Signatures field
      { text: 'PHẦN IV: DANH PHẦN KÝ ĐỐI CHIẾU & BIÊN NHẬN SỔ SÁCH', style: 'sectionHeader', bold: true, fontSize: 10, color: '#0097A7', margin: [0, 15, 0, 6] },
      {
        text: 'Tài liệu mật phục vụ báo cáo hội đồng quản trị gia tộc, được lưu giữ bảo mật trực tuyến tại phân hệ Vault.',
        fontSize: 8,
        color: '#4B5563',
        margin: [0, 0, 0, 15]
      },
      {
        columns: [
          {
            width: '50%',
            stack: [
              { text: 'NGƯỜI LẬP BÁO CÁO', bold: true, alignment: 'center', fontSize: 9, color: '#374151', margin: [0, 0, 0, 3] },
              { text: '(Ký, ghi rõ họ tên)', italic: true, alignment: 'center', fontSize: 7.5, color: '#9CA3AF', margin: [0, 0, 0, 45] },
              { text: 'Hệ thống AssetHub', bold: true, alignment: 'center', fontSize: 9, color: '#374151' },
              { text: 'Chuyên viên rủi ro & danh mục', alignment: 'center', fontSize: 7.5, color: '#6B7280' }
            ]
          },
          {
            width: '50%',
            stack: [
              { text: 'BAN PHÊ DUYỆT THẨM ĐỊNH', bold: true, alignment: 'center', fontSize: 9, color: '#374151', margin: [0, 0, 0, 3] },
              { text: '(Chữ ký số & Đóng dấu điện tử)', italic: true, alignment: 'center', fontSize: 7.5, color: '#9CA3AF', margin: [0, 0, 0, 45] },
              { text: 'PHÒNG COMPLIANCE GIA TỘC', bold: true, alignment: 'center', fontSize: 9, color: '#0097A7' },
              { text: '[ ĐÃ PHÊ DUYỆT ĐIỆN TỬ ]', alignment: 'center', fontSize: 7.5, color: '#10B981', bold: true }
            ]
          }
        ]
      },

      // Footer notice
      {
        text: '\n\n— Báo cáo tài sản bảo mật, nghiêm cấm sao chép hoặc chuyển giao khi chưa có sự đồng ý của RM quản lý trực tiếp —',
        fontSize: 7.5,
        italic: true,
        alignment: 'center',
        color: '#9CA3AF',
        margin: [0, 20, 0, 0]
      }
    ],
    defaultStyle: {
      font: 'Roboto'
    }
  };

  const pdfDoc = printer.createPdfKitDocument(docDefinition);
  
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: any[] = [];
    pdfDoc.on('data', chunk => chunks.push(chunk));
    pdfDoc.on('end', () => resolve(Buffer.concat(chunks)));
    pdfDoc.on('error', err => reject(err));
    pdfDoc.end();
  });
}

