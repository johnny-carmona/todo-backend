import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from './jwt.service';
import { RequestWithUser } from './interfaces/request-with-user.interface';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const token = request.cookies['jwt'];
    if (token) {
      const user = await this.jwtService.validateToken(token);
      if (user) {
        request.user = user;
        return true;
      }
    }
    return false;
  }
}
