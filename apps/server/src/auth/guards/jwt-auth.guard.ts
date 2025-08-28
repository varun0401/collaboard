import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    console.log('--- JwtAuthGuard ---');
    console.log('Request headers:', request.headers);

    const authHeader = request.headers.authorization;
    console.log('Authorization header:', authHeader);

    if (!authHeader) {
      console.log('No Authorization header found!');
    }

    // Call the default Passport logic
    const result = super.canActivate(context);

    console.log('canActivate result:', result);
    return result;
  }

  handleRequest(err: any, user: any, info: any, context: ExecutionContext, status?: any) {
    // Called after Passport verifies the token
    console.log('--- JwtAuthGuard handleRequest ---');
    if (err) console.log('Error:', err);
    if (info) console.log('Info:', info);
    console.log('User:', user);

    // Call the default handleRequest
    return super.handleRequest(err, user, info, context, status);
  }
}
