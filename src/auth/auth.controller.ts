import { BadRequestException, Body, Controller, Get, Post, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Response } from 'express';

@Controller('auth')
export class AuthController {
    constructor(
        private authService: AuthService,
    ) { }

    @Get('google')
    async googleAuth() {
        const url = await this.authService.getGoogleAuthURL();
        return url;
    }
    @Post('google/callback')
    async googleAuthRedirect(@Body() body: any, @Res() res: Response) {
        try {
            const { params: { code } } = body;
            const tokens = await this.authService.getGoogleTokens(code);
            const userInfo = await this.authService.getGoogleUserInfo(tokens.access_token);
            if (userInfo) {
                const jwt = await this.authService.generateSessionToken(userInfo);
                res.cookie('jwt', jwt, {
                    httpOnly: true,
                    sameSite: 'none', // Set to 'None' for cross-site requests
                    secure: true, // Must be true if sameSite is 'None' 
                });
                return res.send(userInfo);
            }
        }
        catch (err) {
            console.error('Error fetching tokens or user info:', err);
            throw new BadRequestException(err);
        }
    }
}
