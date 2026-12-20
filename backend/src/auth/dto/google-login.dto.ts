import { IsString, MaxLength, MinLength } from 'class-validator';

/** ID token (JWT) que entrega el botón "Entrar con Google" del navegador. */
export class GoogleLoginDto {
  @IsString()
  @MinLength(20)
  @MaxLength(4096)
  credential: string;
}
