import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { UpdateSettingsDto } from 'src/modules/settings/dto/settings.dto';

const validateDto = (plain: Record<string, unknown>) =>
  validate(plainToInstance(UpdateSettingsDto, plain));

describe('UpdateSettingsDto ssh keepalive', () => {
  it.each([
    ['sshKeepaliveInterval', 1, true],
    ['sshKeepaliveInterval', 3600, true],
    ['sshKeepaliveInterval', 0, false],
    ['sshKeepaliveInterval', 3601, false],
    ['sshKeepaliveInterval', 1.5, false],
    ['sshKeepaliveCountMax', 1, true],
    ['sshKeepaliveCountMax', 20, true],
    ['sshKeepaliveCountMax', 0, false],
    ['sshKeepaliveCountMax', 21, false],
    ['sshKeepalive', true, true],
    ['sshKeepalive', 'yes', false],
  ])('should validate %s = %p (valid: %p)', async (key, value, isValid) => {
    const errors = await validateDto({ [key]: value });

    expect(errors.length === 0).toBe(isValid);
  });
});
