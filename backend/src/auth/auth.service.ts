
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
    private transporter;

    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private configService: ConfigService,
    ) {
        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: this.configService.get<string>('SMTP_EMAIL'),
                pass: this.configService.get<string>('SMTP_PASSWORD'),
            },
        });
    }

    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.usersService.findOne(email);
        if (user && (await bcrypt.compare(pass, user.password))) {
            const { password, ...result } = user;
            return result;
        }
        return null;
    }

    private verificationCodes = new Map<string, string>();

    async sendVerificationCode(email: string) {
        // Generate a random 6-digit code
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        this.verificationCodes.set(email, code);

        const mailOptions = {
            from: this.configService.get<string>('SMTP_EMAIL'),
            to: email,
            subject: '[Smart Trader] Verification Code',
            text: `Your verification code is: ${code}`,
            html: `<b>Your verification code is: ${code}</b>`,
        };

        try {
            await this.transporter.sendMail(mailOptions);
            console.log(`[Email Service] Sent code ${code} to ${email}`);
            return { message: 'Verification code sent to your email.' };
        } catch (error) {
            console.error('[Email Service] Error sending email:', error);
            // Fallback for demo/testing if email fails (or env vars missing)
            console.log(`[Fallback] Code for ${email}: ${code}`);
            return { message: 'Failed to send email. Check server logs for code (Fallback).' };
        }
    }

    async verifyCode(email: string, code: string) {
        const storedCode = this.verificationCodes.get(email);
        if (storedCode && storedCode === code) {
            this.verificationCodes.delete(email);
            return { verified: true };
        }
        return { verified: false };
    }

    async updateProfile(email: string, updateData: any) {
        return this.usersService.update(email, updateData);
    }

    async login(user: any) {
        const payload = { email: user.email, sub: user.email };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                email: user.email,
                nickname: user.nickname,
            }
        };
    }

    async register(user: User) {
        const existingUser = await this.usersService.findOne(user.email);
        if (existingUser) {
            throw new UnauthorizedException('User already exists');
        }
        return this.usersService.create(user);
    }
}
