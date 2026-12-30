import { HttpException, HttpStatus } from '@nestjs/common';
import { CustomErrorCodes } from 'src/constants';
import ERROR_MESSAGES from 'src/constants/error-messages';
import { SshHostKeyDetails } from 'src/modules/ssh/utils/host-key';

export class SshHostKeyUnknownException extends HttpException {
  constructor(details: SshHostKeyDetails) {
    super(
      {
        message: ERROR_MESSAGES.SSH_HOST_KEY_UNKNOWN(
          details.host,
          details.port,
          details.fingerprint,
        ),
        name: 'SshHostKeyUnknownException',
        statusCode: HttpStatus.BAD_REQUEST,
        errorCode: CustomErrorCodes.SshHostKeyUnknown,
        resource: details,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}
