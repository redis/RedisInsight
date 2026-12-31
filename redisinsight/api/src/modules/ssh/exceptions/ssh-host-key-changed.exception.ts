import { HttpException, HttpStatus } from '@nestjs/common';
import { CustomErrorCodes } from 'src/constants';
import ERROR_MESSAGES from 'src/constants/error-messages';
import { SshHostKeyDetails } from 'src/modules/ssh/utils/host-key';

export class SshHostKeyChangedException extends HttpException {
  constructor(details: SshHostKeyDetails) {
    super(
      {
        message: ERROR_MESSAGES.SSH_HOST_KEY_CHANGED(
          details.host,
          details.port,
        ),
        name: 'SshHostKeyChangedException',
        statusCode: HttpStatus.BAD_REQUEST,
        errorCode: CustomErrorCodes.SshHostKeyChanged,
        resource: details,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}
