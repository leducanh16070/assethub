import { Injectable, Logger, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuditService } from '../audit/audit.service';
import { EncryptionUtil } from '../../common/utils/encryption.util';
import { InitiateTransferDto } from './banking.dto';
import axios from 'axios';
import * as https from 'https';
import * as fs from 'fs';
import * as crypto from 'crypto';

interface BankAccount {
  accountNumber: string;
  bankName: string;
  ownerName: string;
  balance: number;
  currency: string;
}

@Injectable()
export class BankingService {
  private readonly logger = new Logger(BankingService.name);
  
  // Local ledger representation (for database and tracking fallback)
  private mockAccounts: BankAccount[] = [
    { accountNumber: '19035678129011', bankName: 'Techcombank', ownerName: 'ASSET HUB PRIMARY VAULT', balance: 54300000000, currency: 'VND' },
    { accountNumber: '0071000998811', bankName: 'Vietcombank', ownerName: 'ASSET HUB TRUST FUND B', balance: 120000000000, currency: 'VND' },
  ];

  constructor(
    private readonly configService: ConfigService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Helper utility to design a secure https.Agent with mutual TLS (mTLS) configuration
   */
  private getMutualTlsAgent(): https.Agent | null {
    const certPath = this.configService.get<string>('BANK_CLIENT_CERT_PATH');
    const keyPath = this.configService.get<string>('BANK_CLIENT_KEY_PATH');
    const caPath = this.configService.get<string>('BANK_SERVER_CA_PATH');

    // Also support reading direct multiline PEM strings from variables as alternative configs
    const inlineCert = this.configService.get<string>('BANK_CLIENT_CERT');
    const inlineKey = this.configService.get<string>('BANK_CLIENT_KEY');
    const inlineCa = this.configService.get<string>('BANK_SERVER_CA');

    try {
      let clientCert: Buffer | string | undefined;
      let clientKey: Buffer | string | undefined;
      let serverCa: Buffer | string | undefined;

      // 1. Load Certificate
      if (certPath && fs.existsSync(certPath)) {
        clientCert = fs.readFileSync(certPath);
      } else if (inlineCert) {
        clientCert = inlineCert;
      }

      // 2. Load Private Key
      if (keyPath && fs.existsSync(keyPath)) {
        clientKey = fs.readFileSync(keyPath);
      } else if (inlineKey) {
        clientKey = inlineKey;
      }

      // 3. Load Server CA
      if (caPath && fs.existsSync(caPath)) {
        serverCa = fs.readFileSync(caPath);
      } else if (inlineCa) {
        serverCa = inlineCa;
      }

      if (clientCert && clientKey) {
        this.logger.log('🔐 Instantiating Mutual TLS (mTLS) HTTPS agent with corporate client certificates.');
        return new https.Agent({
          cert: clientCert,
          key: clientKey,
          ca: serverCa, // Verify Bank Server credentials
          rejectUnauthorized: true, // Fail early if server cert is invalid (MITM defense)
          keepAlive: true,
        });
      }
    } catch (error) {
      this.logger.error(`Error loading mutual TLS certificates: ${error.message}`);
    }

    this.logger.warn('⚠️ Mutual TLS credentials not fully configured. API calls will run without mTLS context.');
    return null;
  }

  /**
   * Cryptographic request signing utility using RSA-SHA256 signature scheme
   */
  private generateRequestSignature(payload: string): { signature: string; timestamp: string } {
    const timestamp = new Date().toISOString();
    const signKeyPath = this.configService.get<string>('BANK_SIGN_PRIVATE_KEY_PATH');
    const inlineSignKey = this.configService.get<string>('BANK_SIGN_PRIVATE_KEY');

    // Canonical payload structure signature string standard (Prevent replay attacks)
    const canonicalString = `${timestamp}|${payload}`;

    try {
      let privateKey: string | Buffer | undefined;

      if (signKeyPath && fs.existsSync(signKeyPath)) {
        privateKey = fs.readFileSync(signKeyPath);
      } else if (inlineSignKey) {
        privateKey = inlineSignKey;
      }

      if (privateKey) {
        const signer = crypto.createSign('SHA256');
        signer.update(canonicalString);
        signer.end();
        const signature = signer.sign(privateKey, 'base64');
        return { signature, timestamp };
      }
    } catch (error) {
      this.logger.error(`Failed to cryptographically sign external payload: ${error.message}`);
    }

    // Return dummy signature fallback for simulation/testing mode
    return {
      signature: crypto.createHash('sha256').update(canonicalString).digest('base64'),
      timestamp
    };
  }

  /**
   * Retrieves secure balances across registered bank channels
   */
  async getBalances(): Promise<BankAccount[]> {
    this.logger.log('Retrieving balances from associated corporate clearing banks.');
    const apiUrl = this.configService.get<string>('BANK_API_URL');
    const apiKey = this.configService.get<string>('BANK_API_KEY');

    if (!apiUrl || !apiKey) {
      this.logger.warn('Core billing connection credentials missing. Reverting to local cache lookup.');
      return this.mockAccounts;
    }

    try {
      const agent = this.getMutualTlsAgent();
      const payloadString = JSON.stringify({ action: 'GET_BALANCES' });
      const { signature, timestamp } = this.generateRequestSignature(payloadString);

      this.logger.log(`Dispatching balance query requests to: ${apiUrl}/balances`);

      const response = await axios.post(`${apiUrl}/balances`, payloadString, {
        httpsAgent: agent || undefined,
        headers: {
          'Content-Type': 'application/json',
          'X-IBM-Client-Id': apiKey,
          'X-Signature': signature,
          'X-Timestamp': timestamp,
          'X-Request-Id': crypto.randomUUID(),
        },
        timeout: 10000, // Safe 10s billing API timeout limit
      });

      if (response.data && Array.isArray(response.data.accounts)) {
        this.mockAccounts = response.data.accounts;
        return this.mockAccounts;
      }
    } catch (error) {
      this.logger.error(`External core banking dispatch failed: ${error.response?.data || error.message}`);
      // Fail back to local state so the dashboard does not crash during maintenance windows
      this.logger.warn('Executing corporate balance lookup fallback to cached system ledger.');
    }

    return this.mockAccounts;
  }

  /**
   * Initiates money transfer with transactional before-and-after reconciliation hooks
   */
  async initiateTransfer(dto: InitiateTransferDto, requesterId: string): Promise<any> {
    const acc = this.mockAccounts.find(a => a.accountNumber === dto.sourceAccountNumber);
    if (!acc) {
      throw new BadRequestException('Tài khoản thanh toán nguồn không tồn tại trong hệ thống liên kết.');
    }

    if (acc.balance < dto.amount) {
      throw new BadRequestException('Mức số dư khả dụng không đủ để thực hiện bút toán chuyển tiền ra ngoài.');
    }

    // Cryptographic mask setup for audit log at rest protection
    const cryptoKey = this.configService.get<string>('CRYPTO_KEY');
    const encryptedDestinationAccount = EncryptionUtil.encrypt(dto.destinationAccountNumber, cryptoKey);

    // 1. BEFORE HOOK - Write audit capture representing proposal stage
    await this.auditService.log({
      userId: requesterId,
      action: 'BANKING_TRANSFER_INITIATION_STAGE',
      method: 'POST',
      endpoint: '/banking/transfer',
      requestBody: {
        sourceAccount: dto.sourceAccountNumber,
        destinationBank: dto.destinationBankCode,
        destinationAccountEncrypted: encryptedDestinationAccount, // at rest masking
        amount: dto.amount,
        phase: 'BEFORE_EXTERNAL_API_DISPATCH',
        preBalance: acc.balance
      },
      ipAddress: 'BANKING-CORE-IP'
    });

    this.logger.log(`[Before Bank Transfer Hook Completes] Core audit logged. Proceeding to sign and dispatch instruction.`);

    const apiUrl = this.configService.get<string>('BANK_API_URL');
    const apiKey = this.configService.get<string>('BANK_API_KEY');

    let bankTransactionId: string;
    let success = false;
    let responseMetadata: any = {};

    // Prepare pay instructions
    const bankRequestPayload = {
      sourceAccount: dto.sourceAccountNumber,
      targetBankCode: dto.destinationBankCode,
      targetAccount: dto.destinationAccountNumber,
      targetAccountName: dto.destinationAccountName,
      amount: dto.amount,
      memo: dto.reference,
    };

    if (apiUrl && apiKey) {
      this.logger.log(`[mTLS Axios Dispatch] Dispatching transfer to ${apiUrl}/transfer`);
      try {
        const agent = this.getMutualTlsAgent();
        const payloadString = JSON.stringify(bankRequestPayload);
        const { signature, timestamp } = this.generateRequestSignature(payloadString);

        const response = await axios.post(`${apiUrl}/transfer`, payloadString, {
          httpsAgent: agent || undefined,
          headers: {
            'Content-Type': 'application/json',
            'X-IBM-Client-Id': apiKey,
            'X-Signature': signature,
            'X-Timestamp': timestamp,
            'X-Request-Id': crypto.randomUUID(),
          },
          timeout: 15000, // 15 seconds Napas 24/7 endpoint timeout
        });

        if (response.status === 200 || response.status === 201) {
          success = true;
          bankTransactionId = response.data.transactionReference || `TXN-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
          responseMetadata = response.data;
        }
      } catch (error) {
        const errorMsg = error.response ? JSON.stringify(error.response.data) : error.message;
        this.logger.error(`💥 Clearing bank request dismissed: ${errorMsg}`);
        
        // 2. ERROR CAPTURE HOOK - Record gateway rejection
        await this.auditService.log({
          userId: requesterId,
          action: 'BANKING_TRANSFER_FAILED_STAGE',
          method: 'POST',
          endpoint: '/banking/transfer',
          requestBody: {
            error: errorMsg,
            phase: 'DISPATCH_ERROR',
            sourceAccount: dto.sourceAccountNumber,
            amount: dto.amount
          }
        });
        
        throw new InternalServerErrorException(`Cổng giao dịch ngân hàng từ chối thanh toán: ${error.message}`);
      }
    } else {
      // Sandbox fallback mode
      this.logger.warn('⚠️ Corporate API URL not set. Running request in isolated Sandbox Simulator Mode.');
      await new Promise(resolve => setTimeout(resolve, 800)); // Simulate gateway round-trip latency
      success = true;
      bankTransactionId = `FT-${Date.now()}-NAPAS247`;
      responseMetadata = { simulated: true, mode: 'local_sandbox_mock' };
    }

    if (!success) {
      throw new InternalServerErrorException('Cổng thanh toán liên ngân hàng Napas tạm thời không khả dụng. Giao dịch bị hoàn trả.');
    }

    // 3. BALANCE SETTLEMENT DEDUCTION (Local bookkeeping state update)
    acc.balance -= dto.amount;

    // 4. AFTER HOOK - Write audit snapshot reflecting actual ledger changes
    await this.auditService.log({
      userId: requesterId,
      action: 'BANKING_TRANSFER_SETTLED_STAGE',
      method: 'POST',
      endpoint: '/banking/transfer',
      requestBody: {
        sourceAccount: dto.sourceAccountNumber,
        destinationAccountEncrypted: encryptedDestinationAccount,
        amount: dto.amount,
        bankTransactionId,
        phase: 'AFTER_GATEWAY_SETTLED_SUCCESS',
        postBalance: acc.balance,
        gatewayMetadata: responseMetadata
      },
      ipAddress: 'BANKING-CORE-IP',
      responseStatus: 201
    });

    this.logger.log(`[After Bank Transfer Hook Settled] Balance reconciled. Post balance: ${acc.balance} VND. Core Tx ID: ${bankTransactionId}`);

    return {
      status: 'SETTLED',
      bankReferenceCode: bankTransactionId,
      sourceAccount: dto.sourceAccountNumber,
      amountTransferred: dto.amount,
      destinationAccountMasked: `******${dto.destinationAccountNumber.slice(-4)}`,
      recipientBank: dto.destinationBankCode,
      settledTimestamp: new Date().toISOString()
    };
  }
}
