
import { Controller, Request, Post, UseGuards, Body, Get, Patch } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import { User } from '../users/entities/user.entity';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('login')
    async login(@Body() body: any) {
        const user = await this.authService.validateUser(body.email, body.password);
        if (!user) {
            return { message: 'Invalid credentials', statusCode: 401 };
        }
        return this.authService.login(user);
    }

    @Post('register')
    async register(@Body() user: User) {
        return this.authService.register(user);
    }

    @Post('send-code')
    async sendCode(@Body('email') email: string) {
        return this.authService.sendVerificationCode(email);
    }

    @Post('verify-code')
    async verifyCode(@Body() body: { email: string; code: string }) {
        const result = await this.authService.verifyCode(body.email, body.code);
        if (!result.verified) {
            return { message: 'Invalid code', statusCode: 400 };
        }
        return result;
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('profile')
    getProfile(@Request() req) {
        return req.user;
    }

    @UseGuards(AuthGuard('jwt'))
    @Patch('profile')
    async updateProfile(@Request() req, @Body() body: { nickname?: string; password?: string; currentPassword?: string }) {
        if (body.password && body.currentPassword) {
            const user = await this.authService.validateUser(req.user.email, body.currentPassword);
            if (!user) {
                return { message: '현재 비밀번호가 일치하지 않습니다.', statusCode: 400 };
            }
        }
        return this.authService.updateProfile(req.user.email, body);
    }
}
