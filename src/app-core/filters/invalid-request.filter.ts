import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { FastifyReply } from 'fastify';
import { ZodValidationException } from 'nestjs-zod';

@Catch(ZodValidationException)
export class InvalidRequestFilter implements ExceptionFilter {
  catch(exception: ZodValidationException, host: ArgumentsHost) {
    const status = exception.getStatus();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const zodError = exception.getResponse() as any;
    const reply = host.switchToHttp().getResponse<FastifyReply>();
    reply.status(status).send({
      code: 'INVALID_REQUEST',
      message: 'Invalid request',
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      data: zodError.errors,
    });
  }
}
