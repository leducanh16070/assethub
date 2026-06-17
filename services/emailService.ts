// services/emailService.ts
import nodemailer from 'nodemailer';

let transporter: nodemailer.Transporter | null = null;

// Secure debugging string for SMTP config
export function getSMTPConfigDebugInfo() {
  const host = process.env.SMTP_HOST || '(not set)';
  const port = process.env.SMTP_PORT || '(not set)';
  const user = process.env.SMTP_USER || '(not set)';
  const pass = process.env.SMTP_PASS;
  
  let passStatus = '(not set)';
  if (pass) {
    passStatus = `set (length: ${pass.length}, starts with: ${pass.substring(0, 2)}***, ends with: ***${pass.substring(pass.length - 2)})`;
  }
  
  return {
    host,
    port,
    user,
    passStatus,
    from: process.env.SMTP_FROM || `not set (fallback to dynamic from user)`
  };
}

// Initialize custom SMTP transporter lazily
function getTransporter(): nodemailer.Transporter | null {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !port || !user || !pass) {
    console.warn(`[EmailService] ⚠️ SMTP variables are incomplete. Current environment:`, getSMTPConfigDebugInfo());
    return null;
  }

  if (!transporter) {
    try {
      console.log(`✉️ [EmailService] Initializing transporter with config:`, {
        host,
        port,
        user,
        passStatus: 'REDACTED'
      });
      
      transporter = nodemailer.createTransport({
        host,
        port: parseInt(port, 10),
        secure: port === '465', // true for 465, false for 587/other
        auth: {
          user,
          pass,
        },
        tls: {
          rejectUnauthorized: false
        }
      });
      console.log(`✉️ [EmailService] Nodemailer SMTP Transporter created successfully.`);
    } catch (err) {
      console.error('❌ [EmailService] Fatal error initializing SMTP Transporter:', err);
      transporter = null;
    }
  }

  return transporter;
}

/**
 * Verify if SMTP server credentials and connectivity are valid
 */
export async function verifySmtpConnection(): Promise<{ success: boolean; message: string; errorDetails?: any }> {
  const debugInfo = getSMTPConfigDebugInfo();
  console.log(`🔎 [EmailService] Running SMTP connection verification request. Config:`, debugInfo);
  
  const client = getTransporter();
  if (!client) {
    return {
      success: false,
      message: `SMTP is not configured. Missing one or more variables: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS.`,
      errorDetails: debugInfo
    };
  }

  try {
    console.log(`🔎 [EmailService] Direct verification handshake with SMTP host ${debugInfo.host}:${debugInfo.port}...`);
    await client.verify();
    console.log(`✅ [EmailService] SMTP connection verification was SUCCESSFUL.`);
    return {
      success: true,
      message: `Successfully authenticated and connected to SMTP server ${debugInfo.host}:${debugInfo.port}`
    };
  } catch (err: any) {
    console.error(`❌ [EmailService] SMTP validation handshake failed:`, err);
    return {
      success: false,
      message: `SMTP handshake failed: ${err.message || err}`,
      errorDetails: {
        code: err.code,
        command: err.command,
        response: err.response,
        responseCode: err.responseCode,
        stack: err.stack,
        config: debugInfo
      }
    };
  }
}

export interface NotificationPayload {
  id: string;
  title: string;
  content: string;
  type?: string;
  createdAt?: string;
}

/**
 * Sends a notification email to a specific user using HTML formatted template
 */
export async function sendNotificationEmail(
  userEmail: string,
  userName: string,
  notification: NotificationPayload
): Promise<boolean> {
  if (!userEmail || !userEmail.includes('@')) {
    console.warn(`⚠️ [EmailService] Cannot send email, invalid recipient: "${userEmail}"`);
    return false;
  }

  const client = getTransporter();
  if (!client) {
    console.warn(
      `⚠️ [EmailService] SMTP parameters are not fully configured in your environment Variables. ` +
      `Skip sending email to ${userEmail} (${userName}) for notification "${notification.title}".`
    );
    return false;
  }

  const appUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const loginLink = `${appUrl}/admin/notifications`; // notifications list route

  // Choose colors/icons based on type
  let badgeColor = '#0097A7'; // Default Teal
  let typeLabel = 'THÔNG BÁO HỆ THỐNG';

  switch (notification.type) {
    case 'success':
      badgeColor = '#10B981';
      typeLabel = 'HOÀN THÀNH';
      break;
    case 'warning':
      badgeColor = '#F59E0B';
      typeLabel = 'CẢNH BÁO';
      break;
    case 'error':
      badgeColor = '#EF4444';
      typeLabel = 'LỖI HỆ THỐNG';
      break;
    case 'info':
    default:
      badgeColor = '#0097A7';
      typeLabel = 'THÔNG BÁO';
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${notification.title}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          background-color: #F3F4F6;
          margin: 0;
          padding: 0;
          -webkit-font-smoothing: antialiased;
        }
        .container {
          max-width: 600px;
          margin: 40px auto;
          background-color: #FFFFFF;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
          border: 1px solid #E5E7EB;
        }
        .header {
          background-color: #374151; /* Dark Slate Header */
          padding: 24px;
          text-align: center;
        }
        .logo-text {
          color: #FFFFFF;
          font-weight: bold;
          font-size: 20px;
          letter-spacing: 1px;
        }
        .sub-logo {
          color: #0097A7;
          font-size: 11px;
          font-weight: bold;
          margin-top: 4px;
          letter-spacing: 0.5px;
        }
        .body-content {
          padding: 32px 24px;
          color: #1F2937;
          line-height: 1.6;
        }
        .greeting {
          font-size: 16px;
          font-weight: bold;
          margin-bottom: 16px;
          color: #111827;
        }
        .type-badge {
          display: inline-block;
          background-color: ${badgeColor};
          color: #FFFFFF;
          font-size: 10px;
          font-weight: bold;
          padding: 4px 8px;
          border-radius: 4px;
          text-transform: uppercase;
          margin-bottom: 16px;
        }
        .notif-title {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 12px;
          color: #111827;
        }
        .notif-body {
          font-size: 14px;
          color: #4B5563;
          background-color: #F9FAFB;
          border-left: 4px solid #0097A7;
          padding: 16px;
          border-radius: 4px;
          margin-bottom: 24px;
          white-space: pre-wrap;
        }
        .cta-button {
          display: block;
          text-align: center;
          margin: 30px 0;
        }
        .btn-link {
          background-color: #0097A7;
          color: #FFFFFF !important;
          text-decoration: none;
          font-weight: bold;
          font-size: 13px;
          padding: 12px 24px;
          border-radius: 8px;
          letter-spacing: 0.5px;
          box-shadow: 0 2px 4px rgba(0,151,167,0.2);
        }
        .footer {
          background-color: #F9FAFB;
          border-top: 1px solid #E5E7EB;
          padding: 24px;
          text-align: center;
          font-size: 11px;
          color: #9CA3AF;
        }
        .footer-note {
          margin-bottom: 8px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo-text">PLUTUS PLATFORM</div>
          <div class="sub-logo">HỆ THỐNG QUẢN TRỊ TÀI SẢN CAO CẤP</div>
        </div>
        <div class="body-content">
          <div class="greeting">Kính chào Ông/Bà ${userName},</div>
          
          <div class="type-badge">${typeLabel}</div>
          <div class="notif-title">${notification.title}</div>
          
          <p style="font-size: 14px; color: #374151; margin-bottom: 16px;">
            Hệ thống Plutus vừa ghi nhận một thông báo mới quan trọng liên quan đến tài khoản hoặc quyền sở hữu tài sản của Ông/Bà:
          </p>

          <div class="notif-body">
            ${notification.content}
          </div>

          <div class="cta-button">
            <a href="${loginLink}" class="btn-link" target="_blank">TRUY CẬP HỆ THỐNG PLUTUS</a>
          </div>

          <p style="font-size: 12px; color: #6B7280;">
            Nếu nút bấm trên không hoạt động, vui lòng sao chép liên kết dưới đây dán vào trình duyệt của bạn: <br/>
            <span style="word-break: break-all; color: #0097A7;">${loginLink}</span>
          </p>
        </div>
        <div class="footer">
          <div class="footer-note">Đây là email được gửi tự động từ hệ thống quản trị Plutus. Vui lòng không trả lời trực tiếp email này.</div>
          <div>© ${new Date().getFullYear()} Plutus Joint Stock Company. Bảo mật tuyệt đối.</div>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    // 1. Validate and construct a safe fromAddress (Point 6)
    let fromAddress = process.env.SMTP_FROM || '';
    if (!fromAddress || !fromAddress.includes('@')) {
      const sUser = process.env.SMTP_USER || 'noreply@yourdomain.com';
      fromAddress = `"Plutus" <${sUser}>`;
    }

    // Determine target recipient list (auto-copies developer if mail targets standard mock domain)
    const recipients = [userEmail];
    const smtpUser = process.env.SMTP_USER;
    if (smtpUser && smtpUser.includes('@') && smtpUser !== 'your-email@gmail.com') {
      if (userEmail.endsWith('@assethub.com') && !recipients.includes(smtpUser)) {
        console.log(`💡 [EmailService] Auto-copying developer test mailbox "${smtpUser}" for mock recipient "${userEmail}"`);
        recipients.push(smtpUser);
      }
    }

    // 2. Log exact notification start message for each recipient (Point 5)
    recipients.forEach(email => {
      console.log(`[Notification] Sending email to ${email} for notification ${notification.id}`);
    });

    // Send the email (Nodemailer accepts comma-separated recipient strings or arrays)
    await client.sendMail({
      from: fromAddress,
      to: recipients.join(', '),
      subject: `[AssetHub] ${notification.title}`,
      html: htmlContent,
    });

    // 3. Log exact success messages (Point 5)
    recipients.forEach(email => {
      console.log(`[EmailService] Email sent to ${email}`);
    });

    return true;
  } catch (err: any) {
    // Log failures as instructed (Point 5)
    console.error(`[EmailService] Failed to send email to ${userEmail}: ${err.message || err}`);
    return false;
  }
}

/**
 * Sends a premium verification email containing the active OTP activation code.
 */
export async function sendVerificationEmail(
  userEmail: string,
  userName: string,
  code: string,
  expiresHours = 24
): Promise<boolean> {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Kích hoạt Tài khoản AssetHub</title>
      <style>
        body {
          margin: 0;
          padding: 0;
          background-color: #F3F4F6;
          font-family: Arial, sans-serif;
          color: #1F2937;
        }
        .container {
          max-width: 600px;
          margin: 40px auto;
          background-color: #FFFFFF;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 4px 10px rgba(0,0,0,0.05);
          border: 1px solid #E5E7EB;
        }
        .header {
          background-color: #0F172A;
          color: #FFFFFF;
          padding: 30px;
          text-align: center;
          border-bottom: 4px solid #0097A7;
        }
        .logo-text {
          font-size: 22px;
          font-weight: bold;
          letter-spacing: 2px;
          margin-bottom: 4px;
        }
        .sub-logo {
          font-size: 10px;
          letter-spacing: 1.5px;
          color: #94A3B8;
          text-transform: uppercase;
        }
        .body-content {
          padding: 30px;
        }
        .greeting {
          font-size: 16px;
          font-weight: bold;
          color: #111827;
          margin-bottom: 15px;
        }
        .message-intro {
          font-size: 14px;
          line-height: 1.6;
          color: #374151;
          margin-bottom: 24px;
        }
        .otp-container {
          background-color: #F8FAFC;
          border: 1px dashed #CBD5E1;
          border-radius: 6px;
          padding: 24px;
          text-align: center;
          margin-bottom: 24px;
        }
        .otp-label {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          color: #64748B;
          margin-bottom: 8px;
          font-weight: bold;
        }
        .otp-code {
          font-size: 32px;
          font-weight: bold;
          color: #0097A7;
          letter-spacing: 6px;
          margin: 10px 0;
          font-family: "Courier New", monospace;
        }
        .otp-expire {
          font-size: 12px;
          color: #EF4444;
          font-weight: 500;
        }
        .instructions {
          font-size: 13px;
          line-height: 1.5;
          color: #4B5563;
          margin-bottom: 20px;
          background-color: #F0FDFA;
          border-left: 3px solid #0097A7;
          padding: 12px 16px;
          border-radius: 4px;
        }
        .footer {
          background-color: #F9FAFB;
          border-top: 1px solid #E5E7EB;
          padding: 24px;
          text-align: center;
          font-size: 11px;
          color: #9CA3AF;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo-text">PLUTUS PLATFORM</div>
          <div class="sub-logo">HỆ THỐNG XÁC THỰC AN TOÀN CAO CẤP</div>
        </div>
        <div class="body-content">
          <div class="greeting">Kính chào Ông/Bà ${userName},</div>
          
          <div class="message-intro">
            Xin chúc mừng Ông/Bà đã đăng ký tài khoản thành công trên hệ thống <strong>Plutus</strong>. 
            Để hoàn tất kích hoạt tài khoản và bảo mật quyền truy cập danh mục tài sản quý giá, vui lòng sử dụng mã xác thực OTP (One Time Password) dưới đây:
          </div>

          <div class="otp-container">
            <div class="otp-label">MÃ XÁC THỰC kích hoạt (OTP)</div>
            <div class="otp-code">${code}</div>
            <div class="otp-expire">Lưu ý: Mã này sẽ hết hạn trong vòng ${expiresHours} giờ</div>
          </div>

          <div class="instructions">
            <strong>Hướng dẫn:</strong> Nhập mã 6 chữ số này tại màn hình xác thực trên trình duyệt của bạn để kích hoạt ngay tài khoản.
            Tài khoản chưa được kích hoạt quá 24h từ lúc đăng ký sẽ tự động xóa nhằm bảo mật thông tin.
          </div>

          <p style="font-size: 12px; color: #6B7280; line-height: 1.5;">
            Nếu Ông/Bà không thực hiện yêu cầu đăng ký này, vui lòng bỏ qua email hoặc liên hệ bộ phận Compliance của Plutus để kịp thời ngăn chặn các hành vi giả mạo.
          </p>
        </div>
        <div class="footer">
          <div class="footer-note">Đây là email xác thực bảo mật tự động từ Plutus. Vui lòng không trả lời trực tiếp.</div>
          <div>© ${new Date().getFullYear()} Plutus Joint Stock Company. Bảo mật tuyệt đối.</div>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const client = getTransporter();
    if (!client) {
      console.warn('⚠️ [EmailService] SMTP Transporter is not configured. Email verify notification bypassed.');
      return false;
    }

    // Determine fromAddress setup
    let fromAddress = process.env.SMTP_FROM || '';
    if (!fromAddress || !fromAddress.includes('@')) {
      const sUser = process.env.SMTP_USER || 'noreply@yourdomain.com';
      fromAddress = `"Plutus" <${sUser}>`;
    }

    const recipients = [userEmail];
    const smtpUser = process.env.SMTP_USER;
    if (smtpUser && smtpUser.includes('@') && smtpUser !== 'your-email@gmail.com') {
      if (userEmail.endsWith('@assethub.com') && !recipients.includes(smtpUser)) {
        console.log(`💡 [EmailService] Auto-copying developer test mailbox "${smtpUser}" for verification email to "${userEmail}"`);
        recipients.push(smtpUser);
      }
    }

    // Exact required log (Point 5)
    recipients.forEach(email => {
      console.log(`[Notification] Sending email to ${email} for notification VERIFY_EMAIL`);
    });

    await client.sendMail({
      from: fromAddress,
      to: recipients.join(', '),
      subject: `[AssetHub] Mã kích hoạt tài khoản của bạn: ${code}`,
      html: htmlContent,
    });

    // Exact required success log (Point 5)
    recipients.forEach(email => {
      console.log(`[EmailService] Email sent to ${email}`);
    });

    return true;
  } catch (err: any) {
    console.error(`[EmailService] Failed to send email to ${userEmail}: ${err.message || err}`);
    return false;
  }
}
