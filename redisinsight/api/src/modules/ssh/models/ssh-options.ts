import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';
import {
  normalizeHostKeyFingerprint,
  SSH_HOST_KEY_FINGERPRINT_REGEX,
} from 'src/modules/ssh/utils/host-key';

export class SshOptions {
  @Expose()
  id: string;

  @ApiProperty({
    description: 'The hostname of SSH server',
    type: String,
    default: 'localhost',
  })
  @Expose()
  @IsNotEmpty()
  @IsString({ always: true })
  host: string;

  @ApiProperty({
    description: 'The port of SSH server',
    type: Number,
    default: 22,
  })
  @Expose()
  @IsNotEmpty()
  @IsInt({ always: true })
  port: number;

  @ApiPropertyOptional({
    description: 'SSH username',
    type: String,
  })
  @Expose()
  @IsString({ always: true })
  @IsNotEmpty()
  @IsOptional()
  username?: string;

  @ApiPropertyOptional({
    description: 'The SSH password',
    type: String,
  })
  @Expose()
  @IsString({ always: true })
  @IsNotEmpty()
  @IsOptional()
  password?: string;

  @ApiPropertyOptional({
    description: 'The SSH private key',
    type: String,
  })
  @Expose()
  @IsString({ always: true })
  @IsNotEmpty()
  @IsOptional()
  privateKey?: string;

  @ApiPropertyOptional({
    description: 'The SSH passphrase',
    type: String,
  })
  @Expose()
  @IsString({ always: true })
  @IsNotEmpty()
  @IsOptional()
  passphrase?: string;

  @ApiPropertyOptional({
    description:
      'Trusted SSH host key fingerprint (SHA256:<base64>), as shown by ssh-keygen -lf',
    type: String,
    nullable: true,
    example: 'SHA256:uJySugzbcmm5WvIXs7PguyLTFSLNXrHu9tjILL3gKAQ',
  })
  @Expose()
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? normalizeHostKeyFingerprint(value) : value,
  )
  @IsString({ always: true })
  @Matches(SSH_HOST_KEY_FINGERPRINT_REGEX, { always: true })
  hostKeyFingerprint?: string | null;

  @ApiPropertyOptional({
    description:
      'Reject an unknown host key with its fingerprint instead of trusting it on first use. Never stored.',
    type: Boolean,
  })
  @Expose()
  @IsOptional()
  @IsBoolean({ always: true })
  hostKeyPrompt?: boolean;
}
