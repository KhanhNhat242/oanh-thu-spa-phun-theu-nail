import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import { CmsError } from './domain/errors.js';
import { ValidationError } from './domain/schema.js';

const ERROR_NAMES: Record<number, string> = {
  400: 'Bad Request',
  404: 'Not Found',
  409: 'Conflict',
  413: 'Payload Too Large',
  415: 'Unsupported Media Type',
  422: 'Unprocessable Entity',
  503: 'Service Unavailable',
};

/**
 * Lỗi nghiệp vụ CMS (thông báo tiếng Việt) → response cùng dạng lỗi chuẩn của Nest `{ statusCode, message, error }`.
 * ValidationError (dữ liệu nội dung admin gửi sai) → 422.
 */
@Catch(CmsError, ValidationError)
export class CmsExceptionFilter implements ExceptionFilter {
  catch(exception: CmsError | ValidationError, host: ArgumentsHost) {
    const status = exception instanceof CmsError ? exception.status : HttpStatus.UNPROCESSABLE_ENTITY;
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(status)
      .json({ statusCode: status, message: exception.message, error: ERROR_NAMES[status] ?? 'Error' });
  }
}
