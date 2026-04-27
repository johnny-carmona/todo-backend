import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import * as qs from 'qs';
import { Token } from './interfaces/token.interface';
import { User } from './interfaces/user.interface';
import { JwtService } from './jwt.service';

@Injectable()
export class AuthService {
    constructor(
        private configService: ConfigService,
        private readonly jwtService: JwtService
    ) { }
    async getGoogleAuthURL(): Promise<string> {
        const rootUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
        const options = {
            redirect_uri: this.configService.get<string>('GOOGLE_REDIRECT_URI'),
            client_id: this.configService.get<string>('GOOGLE_CLIENT_ID'),
            access_type: 'offline',
            response_type: 'code',
            prompt: 'consent',
            scope: [
                'https://www.googleapis.com/auth/userinfo.profile',
                'https://www.googleapis.com/auth/userinfo.email',
            ].join(' '),
        };
        return `${rootUrl}?${qs.stringify(options)}`;
    }

    async getGoogleTokens(code: string): Promise<Token> {
        const url = 'https://oauth2.googleapis.com/token';
        const values = {
            code,
            client_id: this.configService.get<string>('GOOGLE_CLIENT_ID'),
            client_secret: this.configService.get<string>('GOOGLE_CLIENT_SECRET'),
            redirect_uri: this.configService.get<string>('GOOGLE_REDIRECT_URI'),
            grant_type: 'authorization_code',
        };
        const res = await axios.post(url, qs.stringify(values), {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
        });
        return res.data;
    }

    async getGoogleUserInfo(accessToken: string): Promise<any> {
        const res = await axios.get(`https://www.googleapis.com/oauth2/v1/userinfo`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });
        return res.data;
    }

    async generateSessionToken(user: User): Promise<string> {
        const token = await this.jwtService.generateToken({ user });
        return token;
    }
}
