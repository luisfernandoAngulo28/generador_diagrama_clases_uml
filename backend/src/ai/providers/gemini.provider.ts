import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { UmlModel } from '../../diagrams/uml.types.js';
import type { EditDiagramResult } from '../operations.types.js';
import { EDIT_SYSTEM_PROMPT, VISION_SYSTEM_PROMPT, stripJsonFences } from '../prompts.js';
import type { AiCallOptions, AiProvider } from './ai-provider.interface.js';
import { firstAnswer } from './first-answer.js';

function isTransientGeminiError(err: unknown): boolean {
  const status = (err as { status?: number } | undefined)?.status;
  return status === 503 || status === 429;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** How long the main model gets before the light one is asked too. */
const HEDGE_MS = 15_000;
const REQUEST_TIMEOUT_MS = 60_000;
/** Pauses before asking every model again after a 503/429 ("high demand" lasts seconds). */
const RETRY_PAUSES_MS = [1_000, 3_000];

@Injectable()
export class GeminiProvider implements AiProvider {
  readonly id = 'GEMINI_CLOUD' as const;
  private readonly client: GoogleGenerativeAI;
  private readonly modelName: string;

  constructor(private readonly configService: ConfigService) {
    this.client = new GoogleGenerativeAI(
      this.configService.get<string>('GEMINI_API_KEY') ?? '',
    );
    this.modelName = this.configService.get<string>('GEMINI_MODEL') ?? 'gemini-3.6-flash';
  }

  private getCandidateModels(): string[] {
    const list = [this.modelName, 'gemini-3.5-flash-lite', 'gemini-3.6-flash'];
    return [...new Set(list)];
  }

  private async generateWithFallback(
    systemInstruction: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    contents: any,
  ): Promise<string> {
    const attempts = this.getCandidateModels().map((model) => async () => {
      const genModel = this.client.getGenerativeModel(
        { model, systemInstruction },
        { timeout: REQUEST_TIMEOUT_MS },
      );
      const result = await genModel.generateContent(contents);
      return result.response.text();
    });
    let lastError: unknown;

    for (const pause of [0, ...RETRY_PAUSES_MS]) {
      if (pause) await sleep(pause);
      try {
        return await firstAnswer(attempts, HEDGE_MS);
      } catch (err) {
        lastError = err;
        if (!isTransientGeminiError(err)) break;
      }
    }

    if (isTransientGeminiError(lastError)) {
      throw new ServiceUnavailableException(
        'El servicio de IA (Gemini) está temporalmente saturado. Intenta de nuevo en unos segundos.',
      );
    }
    throw lastError;
  }

  /** True when an API key is configured; without it the hybrid engine won't try the cloud. */
  isConfigured(): boolean {
    return Boolean(this.configService.get<string>('GEMINI_API_KEY'));
  }

  async editDiagram(
    message: string,
    model: UmlModel,
    options: AiCallOptions = {},
  ): Promise<EditDiagramResult> {
    const prompt = `Modelo actual del diagrama:\n${JSON.stringify(model)}\n\nMensaje del usuario:\n${message}`;
    const contents = options.image
      ? [
          { inlineData: { mimeType: options.image.mediaType, data: options.image.data } },
          {
            text:
              `${prompt}\n\nEl usuario adjuntó la imagen de arriba. Léela para responder: si pide ` +
              `transcribirla, copia el texto tal cual en "reply"; si es un diagrama UML y pide ` +
              `dibujarlo o pasarlo al lienzo, usa operaciones. Responde en el mismo JSON de siempre.`,
          },
        ]
      : prompt;

    const rawText = await this.generateWithFallback(
      options.systemPrompt ?? EDIT_SYSTEM_PROMPT,
      contents,
    );
    const jsonText = stripJsonFences(rawText);

    try {
      const parsed = JSON.parse(jsonText) as {
        reply?: unknown;
        operations?: unknown;
      };
      return {
        reply: typeof parsed.reply === 'string' ? parsed.reply : '',
        operations: Array.isArray(parsed.operations) ? (parsed.operations as EditDiagramResult['operations']) : [],
      };
    } catch {
      return { reply: rawText, operations: [] };
    }
  }

  async interpretDiagramPhoto(
    imageBase64: string,
    mediaType: 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
  ): Promise<UmlModel> {
    const rawText = await this.generateWithFallback(VISION_SYSTEM_PROMPT, [
      { inlineData: { mimeType: mediaType, data: imageBase64 } },
      { text: 'Interpreta este diagrama de clases UML dibujado a mano y devuelve el JSON del modelo.' },
    ]);

    const jsonText = stripJsonFences(rawText);

    try {
      const parsed = JSON.parse(jsonText) as UmlModel;
      return {
        classes: Array.isArray(parsed.classes) ? parsed.classes : [],
        relations: Array.isArray(parsed.relations) ? parsed.relations : [],
      };
    } catch {
      throw new BadRequestException(
        'No se pudo interpretar la foto como un diagrama de clases. Intenta con una imagen más clara.',
      );
    }
  }
}
