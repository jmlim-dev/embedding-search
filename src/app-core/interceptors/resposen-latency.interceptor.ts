import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { FastifyReply, FastifyRequest } from 'fastify';
import { map, Observable } from 'rxjs';

@Injectable()
export class ResponseLatencyInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = Date.now();
    return next.handle().pipe(
      map((v) => {
        const req = context.switchToHttp().getRequest<FastifyRequest>();
        if (req.headers['x-response-latency'] === 'true') {
          const res = context.switchToHttp().getResponse<FastifyReply>();
          res.header('x-response-latency', Date.now() - startTime);
        }
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return v;
      }),
    );
  }
}
