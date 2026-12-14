import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInstance,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Exclude, Expose, Transform, Type } from 'class-transformer';
import { pickDefinedAgreements } from 'src/dto/dto-transformer';
import { Default } from 'src/common/decorators';
import config from 'src/utils/config';
import { IAgreementSpec } from 'src/modules/settings/models/agreements.interface';
import {
  SSH_KEEPALIVE_COUNT_MAX_RANGE,
  SSH_KEEPALIVE_DEFAULT_COUNT_MAX,
  SSH_KEEPALIVE_DEFAULT_INTERVAL_SEC,
  SSH_KEEPALIVE_INTERVAL_RANGE_SEC,
  ToggleAnalyticsReason,
  ToggleAnalyticsReasonType,
} from 'src/modules/settings/constants/settings';

const REDIS_SCAN_CONFIG = config.get('redis_scan');
const WORKBENCH_CONFIG = config.get('workbench');

export enum TimezoneOption {
  Local = 'local',
  UTC = 'UTC',
}

export class GetAgreementsSpecResponse {
  @ApiProperty({
    description: 'Version of agreements specification.',
    type: String,
    example: '1.0.0',
  })
  version: string;

  @ApiProperty({
    description: 'Agreements specification.',
    type: Object,
    example: {
      eula: {
        defaultValue: false,
        required: true,
        since: '1.0.0',
        editable: false,
        title: 'License Terms',
        label: 'I have read and understood the License Terms',
      },
    },
  })
  agreements: IAgreementSpec;
}

export class GetUserAgreementsResponse {
  @ApiProperty({
    description: 'Last version on agreements set by the user.',
    type: String,
  })
  version: string;

  @ApiPropertyOptional({
    description: 'Did the user accept the EULA agreement.',
    type: Boolean,
  })
  eula?: boolean;

  @ApiPropertyOptional({
    description: 'Did the user accept the analytics agreement.',
    type: Boolean,
  })
  analytics?: boolean;

  @ApiPropertyOptional({
    description: 'Did the user accept the notifications agreement.',
    type: Boolean,
  })
  notifications?: boolean;

  @Exclude()
  encryption?: boolean;
}

export class GetAppSettingsResponse {
  @ApiProperty({
    description: 'Applied application theme.',
    type: String,
    example: 'DARK',
  })
  @Expose()
  @Default(null)
  theme: string = null;

  @ApiProperty({
    description: 'Applied application language.',
    type: String,
    example: 'en',
  })
  @Expose()
  @Default(null)
  language: string | null = null;

  @ApiProperty({
    description: 'Applied application date format',
    type: String,
    example: 'yyyy-mm-dd',
  })
  @Expose()
  @Default(null)
  dateFormat: string = null;

  @ApiProperty({
    description: 'Applied application timezone',
    enum: TimezoneOption,
    enumName: 'TimezoneOption',
    example: 'local',
  })
  @Expose()
  @Default(null)
  timezone: TimezoneOption = null;

  @ApiProperty({
    description: 'Applied the threshold for scan operation.',
    type: Number,
    example: 10000,
  })
  @Expose()
  @Default(REDIS_SCAN_CONFIG.scanThreshold)
  scanThreshold: number = REDIS_SCAN_CONFIG.scanThreshold;

  @ApiProperty({
    description: 'Applied the batch of the commands for workbench.',
    type: Number,
    example: 5,
  })
  @Expose()
  @Default(WORKBENCH_CONFIG.countBatch)
  batchSize: number = WORKBENCH_CONFIG.countBatch;

  @ApiProperty({
    description:
      'Keep SSH tunnels alive with periodic keepalive packets. Null means not set by the user.',
    type: Boolean,
    nullable: true,
    example: false,
  })
  @Expose()
  @Default(null)
  sshKeepalive: boolean | null = null;

  @ApiProperty({
    description: 'SSH keepalive interval in seconds.',
    type: Number,
    example: 30,
  })
  @Expose()
  @Default(SSH_KEEPALIVE_DEFAULT_INTERVAL_SEC)
  sshKeepaliveInterval: number = SSH_KEEPALIVE_DEFAULT_INTERVAL_SEC;

  @ApiProperty({
    description:
      'Unanswered SSH keepalive packets before the tunnel is dropped.',
    type: Number,
    example: 3,
  })
  @Expose()
  @Default(SSH_KEEPALIVE_DEFAULT_COUNT_MAX)
  sshKeepaliveCountMax: number = SSH_KEEPALIVE_DEFAULT_COUNT_MAX;

  @ApiProperty({
    description:
      'SSH keepalive is effectively on, taking environment variables into account.',
    type: Boolean,
    example: false,
  })
  @Expose()
  @Default(false)
  sshKeepaliveEnabled: boolean = false;

  @ApiProperty({
    description:
      'The SSH keepalive interval is set by an environment variable and cannot be changed here',
    type: Boolean,
    example: false,
  })
  @Expose()
  @Default(false)
  sshKeepaliveIntervalOverridden: boolean = false;

  @ApiProperty({
    description:
      'The SSH keepalive retries count is set by an environment variable and cannot be changed here',
    type: Boolean,
    example: false,
  })
  @Expose()
  @Default(false)
  sshKeepaliveCountMaxOverridden: boolean = false;

  @ApiProperty({
    description:
      'Flag indicating that terms and conditions are accepted via environment variable',
    type: Boolean,
    example: false,
  })
  @Expose()
  @Default(false)
  acceptTermsAndConditionsOverwritten: boolean = false;

  @ApiProperty({
    description: 'Agreements set by the user.',
    type: GetUserAgreementsResponse,
    example: {
      version: '1.0.0',
      eula: true,
      analytics: true,
      encryption: true,
      notifications: true,
    },
  })
  @Expose()
  agreements: GetUserAgreementsResponse;
}

export class UpdateSettingsDto {
  @ApiPropertyOptional({
    description: 'Application theme.',
    type: String,
    example: 'DARK',
  })
  @IsOptional()
  @IsString()
  theme?: string;

  @ApiPropertyOptional({
    description: 'Application language.',
    type: String,
    example: 'en',
  })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({
    description: 'Application date format.',
    type: String,
    example: 'yyyy-mm-dd',
  })
  @IsOptional()
  @IsString()
  dateFormat?: string;

  @ApiPropertyOptional({
    description: 'Application timezone.',
    type: String,
    example: 'local',
  })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiPropertyOptional({
    description: 'Threshold for scan operation.',
    type: Number,
    example: 10000,
  })
  @IsOptional()
  @IsInt({ always: true })
  @Min(500)
  scanThreshold?: number;

  @ApiPropertyOptional({
    description: 'Batch for workbench pipeline.',
    type: Number,
    example: 5,
  })
  @IsOptional()
  @IsInt({ always: true })
  @Min(0)
  batchSize?: number;

  @ApiPropertyOptional({
    description: 'Keep SSH tunnels alive with periodic keepalive packets.',
    type: Boolean,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  sshKeepalive?: boolean;

  @ApiPropertyOptional({
    description: 'SSH keepalive interval in seconds.',
    type: Number,
    example: 30,
  })
  @IsOptional()
  @IsInt({ always: true })
  @Min(SSH_KEEPALIVE_INTERVAL_RANGE_SEC.min)
  @Max(SSH_KEEPALIVE_INTERVAL_RANGE_SEC.max)
  sshKeepaliveInterval?: number;

  @ApiPropertyOptional({
    description:
      'Unanswered SSH keepalive packets before the tunnel is dropped.',
    type: Number,
    example: 3,
  })
  @IsOptional()
  @IsInt({ always: true })
  @Min(SSH_KEEPALIVE_COUNT_MAX_RANGE.min)
  @Max(SSH_KEEPALIVE_COUNT_MAX_RANGE.max)
  sshKeepaliveCountMax?: number;

  @ApiPropertyOptional({
    description:
      'Agreements. On first setup all keys from the agreements spec must be provided: eula, analytics, notifications, encryption.',
    type: Map,
    example: {
      eula: true,
      analytics: false,
      notifications: false,
      encryption: false,
    },
  })
  @IsOptional()
  @Type(() => Map)
  @IsInstance(Map)
  @Transform(pickDefinedAgreements)
  @IsBoolean({ each: true })
  agreements?: Map<string, boolean>;

  @ApiPropertyOptional({
    description: 'Reason describing why analytics are enabled',
    type: String,
    example: 'install',
  })
  @IsOptional()
  @IsString()
  @IsEnum(ToggleAnalyticsReason)
  analyticsReason?: ToggleAnalyticsReasonType;
}
