import {
  ConflictException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { displayNameFor, toGoogleIdentity, unusablePassword } from './google-identity.js';
import { UsersService } from '../users/users.service.js';
import type { User } from '../users/entities/user.entity.js';
import type { RegisterDto } from './dto/register.dto.js';
import type { LoginDto } from './dto/login.dto.js';
import type { UpdateProfileDto } from './dto/update-profile.dto.js';

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
}

export interface AuthResult {
  token: string;
  user: { id: string; name: string; email: string };
}

const SALT_ROUNDS = 10;
const TOKEN_TTL = '7d';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly config: ConfigService,
  ) {}

  private get jwtSecret(): string {
    return this.config.get<string>('JWT_SECRET', 'dev-secret-change-me');
  }

  private signToken(user: User): string {
    const payload: JwtPayload = { sub: user.id, email: user.email, name: user.name };
    return jwt.sign(payload, this.jwtSecret, { expiresIn: TOKEN_TTL });
  }

  private toAuthResult(user: User): AuthResult {
    return {
      token: this.signToken(user),
      user: { id: user.id, name: user.name, email: user.email },
    };
  }

  async register(dto: RegisterDto): Promise<AuthResult> {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Ya existe una cuenta con ese correo.');
    }
    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    const user = await this.usersService.create({
      name: dto.name.trim(),
      email: dto.email,
      passwordHash,
    });
    return this.toAuthResult(user);
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Correo o contraseña incorrectos.');
    }
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Correo o contraseña incorrectos.');
    }
    return this.toAuthResult(user);
  }

  /** Client ID de Google (público). Vacío = login con Google desactivado. */
  get googleClientId(): string | null {
    return this.config.get<string>('GOOGLE_CLIENT_ID')?.trim() || null;
  }

  private googleClient?: OAuth2Client;

  /**
   * Login con Google: verifica el ID token (firma de Google, audiencia = nuestro
   * Client ID y vencimiento). Si el correo ya tiene cuenta entra a esa misma;
   * si no, crea una cuenta nueva sin contraseña utilizable.
   */
  async loginWithGoogle(credential: string): Promise<AuthResult> {
    const clientId = this.googleClientId;
    if (!clientId) {
      throw new ServiceUnavailableException('El inicio de sesión con Google no está configurado.');
    }
    this.googleClient ??= new OAuth2Client(clientId);
    let identity;
    try {
      const ticket = await this.googleClient.verifyIdToken({ idToken: credential, audience: clientId });
      identity = toGoogleIdentity(ticket.getPayload());
    } catch {
      throw new UnauthorizedException('No se pudo verificar la cuenta de Google.');
    }
    if (!identity) {
      throw new UnauthorizedException('La cuenta de Google no tiene un correo verificado.');
    }

    const existing = await this.usersService.findByEmail(identity.email);
    if (existing) return this.toAuthResult(existing);

    const user = await this.usersService.create({
      name: displayNameFor(identity),
      email: identity.email,
      passwordHash: await bcrypt.hash(unusablePassword(), SALT_ROUNDS),
    });
    return this.toAuthResult(user);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<AuthResult> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado.');
    }

    if (dto.email && dto.email.toLowerCase() !== user.email.toLowerCase()) {
      const existing = await this.usersService.findByEmail(dto.email);
      if (existing && existing.id !== user.id) {
        throw new ConflictException('Ya existe otra cuenta con ese correo electrónico.');
      }
      user.email = dto.email.toLowerCase();
    }

    if (dto.name && dto.name.trim().length > 0) {
      user.name = dto.name.trim();
    }

    if (dto.newPassword) {
      if (!dto.currentPassword) {
        throw new UnauthorizedException('Debes ingresar tu contraseña actual para cambiarla.');
      }
      const valid = await bcrypt.compare(dto.currentPassword, user.passwordHash);
      if (!valid) {
        throw new UnauthorizedException('La contraseña actual es incorrecta.');
      }
      user.passwordHash = await bcrypt.hash(dto.newPassword, SALT_ROUNDS);
    }

    const updated = await this.usersService.updateUser(user);
    return this.toAuthResult(updated);
  }

  verifyToken(token: string): JwtPayload {
    return jwt.verify(token, this.jwtSecret) as JwtPayload;
  }
}
