// src/modules/notifications/email.service.ts
/**
 * Email notification service integration helper for Client & Admin workspace.
 * Resolves to the backend email delivery helper.
 */
export interface NotificationPayload {
  id: string;
  title: string;
  content: string;
  type?: string;
  createdAt?: string;
}

/**
 * Notice: SMTP email delivery runs exclusively on the Node/Express backend (server.ts) 
 * using the server service located at '/services/emailService.ts' to lock down security credentials.
 */
export function getEmailConfigInfo() {
  return {
    smtpHost: '__SMTP_HOST__',
    smtpPort: '__SMTP_PORT__',
    smtpUser: '__SMTP_USER__',
    secure: 'Auto (TLS/STARTTLS On)'
  };
}
