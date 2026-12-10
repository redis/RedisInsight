import { HttpException, Injectable, Logger } from '@nestjs/common';
import { SshTunnel } from 'src/modules/ssh/models/ssh-tunnel';
import { UnableToCreateTunnelException } from 'src/modules/ssh/exceptions';
import { Endpoint, SessionMetadata } from 'src/common/models';
import { SshOptions } from 'src/modules/ssh/models/ssh-options';
import { createTunnel } from 'tunnel-ssh';
import config, { Config } from 'src/utils/config';
import { SettingsRepository } from 'src/modules/settings/repositories/settings.repository';
import { resolveKeepalive } from 'src/modules/ssh/ssh-keepalive';

const SSH_CONFIG = config.get('ssh') as Config['ssh'];

@Injectable()
export class SshTunnelProvider {
  private logger = new Logger('SshTunnelProvider');

  constructor(private readonly settingsRepository: SettingsRepository) {}

  public async createTunnel(
    target: Endpoint,
    sshOptions: SshOptions,
    sessionMetadata: SessionMetadata,
  ) {
    try {
      const keepalive = await this.getKeepalive(sessionMetadata);

      const [server, client] = await createTunnel(
        {
          autoClose: true,
        },
        {
          host: '127.0.0.1',
        },
        {
          ...keepalive,
          ...sshOptions,
        },
        {
          dstAddr: target.host,
          dstPort: target.port,
        },
      );

      return new SshTunnel(server, client, {
        targetHost: target.host,
        targetPort: target.port,
      });
    } catch (e) {
      if (e instanceof HttpException) {
        throw e;
      }

      throw new UnableToCreateTunnelException(e.message);
    }
  }

  // Keepalive is best effort: a settings read failure must not block the connection
  private async getKeepalive(sessionMetadata: SessionMetadata) {
    try {
      const settings =
        await this.settingsRepository.getOrCreate(sessionMetadata);
      return resolveKeepalive(SSH_CONFIG, settings?.data);
    } catch (e) {
      this.logger.warn(
        'Unable to read SSH keepalive settings, using environment values only',
        e,
      );
      return resolveKeepalive(SSH_CONFIG);
    }
  }
}
