import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LdapAuthService {
  private readonly logger = new Logger(LdapAuthService.name);
  private readonly isEnabled: boolean;

  constructor(private readonly configService: ConfigService) {
    this.isEnabled = this.configService.get<string>('LDAP_ENABLED') === 'true';
  }

  /**
   * Check if LDAP is enabled
   */
  isLdapActive(): boolean {
    return this.isEnabled;
  }

  /**
   * Simulates/Executes LDAP authentication verification
   * In a real system, we'd use a package like `ldapjs`
   */
  async authenticate(email: string, passwordHex: string): Promise<boolean> {
    if (!this.isEnabled) {
      return false;
    }

    this.logger.log(`Initiating LDAP sequence authentication request for user matching ${email}`);
    
    // Config validation mock check
    const ldapUrl = this.configService.get<string>('LDAP_URL');
    if (!ldapUrl) {
      this.logger.warn('LDAP authentication active but LDAP_URL parameter is unconfigured.');
      return false;
    }

    // Mock successful authentication for typical test emails under LDAP domain
    if (email.endsWith('@assethub.com') && passwordHex === 'ldapPass123') {
      this.logger.log(`LDAP authentication success for email matching ${email}`);
      return true;
    }

    this.logger.error(`LDAP access check failed: Invalid credentials for user matching ${email}`);
    return false;
  }
}
