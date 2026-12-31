import { HttpException, Injectable, Logger } from '@nestjs/common';
import { SshTunnel } from 'src/modules/ssh/models/ssh-tunnel';
import {
  SshHostKeyChangedException,
  SshHostKeyUnknownException,
  UnableToCreateTunnelException,
} from 'src/modules/ssh/exceptions';
import { Endpoint, SessionMetadata } from 'src/common/models';
import { SshOptions } from 'src/modules/ssh/models/ssh-options';
import { createTunnel } from 'tunnel-ssh';
import config, { Config } from 'src/utils/config';
import { SettingsRepository } from 'src/modules/settings/repositories/settings.repository';
import { resolveKeepalive } from 'src/modules/ssh/ssh-keepalive';
import {
  decideHostKey,
  getHostKeyFingerprint,
  getHostKeyType,
  HostKeyDecision,
  isInvalidSshHostKeyPolicy,
  SshHostKeyDetails,
} from 'src/modules/ssh/utils/host-key';

const SSH_CONFIG = config.get('ssh') as Config['ssh'];

@Injectable()
export class SshTunnelProvider {
  private logger = new Logger('SshTunnelProvider');

  constructor(private readonly settingsRepository: SettingsRepository) {
    const policy = process.env.RI_SSH_HOST_KEY_POLICY;
    if (isInvalidSshHostKeyPolicy(policy)) {
      this.logger.warn(
        `Invalid RI_SSH_HOST_KEY_POLICY "${policy}", using "${SSH_CONFIG.hostKeyPolicy}". Expected accept-new, strict or off.`,
      );
    }
  }

  public async createTunnel(
    target: Endpoint,
    sshOptions: SshOptions,
    sessionMetadata: SessionMetadata,
  ) {
    let hostKeyRejection: HttpException | undefined;

    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { hostKeyFingerprint, hostKeyPrompt, ...connectOptions } =
        sshOptions;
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
          ...connectOptions,
          hostVerifier: (key: Buffer) => {
            const presented = getHostKeyFingerprint(key);
            const decision = decideHostKey({
              stored: sshOptions.hostKeyFingerprint,
              presented,
              prompt: !!hostKeyPrompt,
              policy: SSH_CONFIG.hostKeyPolicy,
            });

            if (decision === 'learn') {
              sshOptions.hostKeyFingerprint = presented;
            }

            hostKeyRejection = this.getHostKeyRejection(decision, {
              host: sshOptions.host,
              port: sshOptions.port,
              keyType: getHostKeyType(key),
              fingerprint: presented,
              expectedFingerprint: sshOptions.hostKeyFingerprint ?? undefined,
            });

            return !hostKeyRejection;
          },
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
      if (hostKeyRejection) {
        throw hostKeyRejection;
      }

      if (e instanceof HttpException) {
        throw e;
      }

      throw new UnableToCreateTunnelException(e.message);
    }
  }

  private getHostKeyRejection(
    decision: HostKeyDecision,
    details: SshHostKeyDetails,
  ): HttpException | undefined {
    if (decision === 'unknown') {
      return new SshHostKeyUnknownException({
        ...details,
        expectedFingerprint: undefined,
      });
    }

    if (decision === 'changed') {
      return new SshHostKeyChangedException(details);
    }

    return undefined;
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
