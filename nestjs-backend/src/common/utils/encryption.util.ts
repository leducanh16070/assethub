import * as crypto from 'crypto';

export class EncryptionUtil {
  private static readonly ALGORITHM = 'aes-256-gcm';
  
  /**
   * Encrypts plain text using AES-256-GCM
   * @param text Plain text content
   * @param keyHex Secret key in hex encoding (64 characters / 32 bytes)
   */
  static encrypt(text: string, keyHex: string): string {
    if (!keyHex || keyHex.length !== 64) {
      throw new Error('Cryptographic error: AES-256-GCM requires a 32-byte key represented as a 64-character hex string.');
    }

    const key = Buffer.from(keyHex, 'hex');
    const iv = crypto.randomBytes(16); // 16 bytes IV for GCM recommended is 12, but we support generic size up to 16
    const cipher = crypto.createCipheriv(this.ALGORITHM, key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag().toString('hex');

    // Return format structured as iv:authtag:encrypted
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
  }

  /**
   * Decrypts encrypted text using AES-256-GCM
   * @param cipherText Token formatted as iv:authtag:encrypted
   * @param keyHex Secret key in hex encoding
   */
  static decrypt(cipherText: string, keyHex: string): string {
    if (!keyHex || keyHex.length !== 64) {
      throw new Error('Cryptographic error: AES-256-GCM requires a 32-byte key represented as a 64-character hex string.');
    }

    const parts = cipherText.split(':');
    if (parts.length !== 3) {
      throw new Error('Cryptographic error: Invalid encrypted payload configuration state.');
    }

    const iv = Buffer.from(parts[0], 'hex');
    const authTag = Buffer.from(parts[1], 'hex');
    const encryptedData = Buffer.from(parts[2], 'hex');

    const key = Buffer.from(keyHex, 'hex');
    const decipher = crypto.createDecipheriv(this.ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedData, undefined, 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }
}
