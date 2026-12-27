import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser, Public, TokenService } from '@nestjs/authentication';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import type { Store } from '../../generated/prisma/client.js';
import { CurrentStore } from '../stores/current-store.decorator.js';
import type { AuthUser } from '../users/user.types.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

const REFRESH_COOKIE = 'refresh_token';
const FOURTEEN_DAYS = 14 * 24 * 60 * 60 * 1000;

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly tokens: TokenService,
  ) {}

  // register, login and refresh allow a few tries a minute from one address
  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('register')
  async register(
    @CurrentStore() store: Store,
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.authService.register(store.id, dto);
    return this.startSession(user, res);
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('login')
  @HttpCode(200)
  async login(
    @CurrentStore() store: Store,
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.authService.login(store.id, dto);
    return this.startSession(user, res);
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('refresh')
  @HttpCode(200)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const oldToken = req.cookies?.[REFRESH_COOKIE];
    if (!oldToken) {
      throw new UnauthorizedException('Please log in again');
    }

    const { accessToken, refreshToken } = await this.tokens.refresh(oldToken);
    this.setRefreshCookie(res, refreshToken);
    return { accessToken };
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (token) {
      await this.tokens.revoke(token);
    }
    res.clearCookie(REFRESH_COOKIE, { path: '/api/auth' });
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return user;
  }

  // the short lived access token goes in the response body,
  // the long lived refresh token goes in a cookie JavaScript cannot read
  private async startSession(user: AuthUser, res: Response) {
    const { accessToken, refreshToken } = await this.tokens.issue(user.id, {
      method: 'password',
    });
    this.setRefreshCookie(res, refreshToken);
    return { user, accessToken };
  }

  private setRefreshCookie(res: Response, token: string) {
    res.cookie(REFRESH_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/api/auth',
      maxAge: FOURTEEN_DAYS,
    });
  }
}
