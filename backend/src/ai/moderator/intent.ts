/**
 * Deterministic guard for the moderator's rule "solo modifica el lienzo si
 * te lo piden explícitamente". The prompt asks for it, but a model doesn't
 * always obey — so canvas operations are only kept when the message:
 *   - contains an explicit change verb ("agrega", "renombra", "avancemos"…), or
 *   - starts by confirming a change the moderator just proposed
 *     ("sí, hazlo", "dale", "ok, adelante").
 * Questions like "¿quién creó Pedido?" or "¿qué es una composición?" never
 * touch the shared diagram, whatever the model answers.
 *
 * Everything is matched without accents ("anade", "añade" and "añadé" are the
 * same) and each verb accepts its pronouns ("agrégame", "borrame", "colocale").
 * Past forms stay out: "agregó" → "agrego" is not in the list.
 */
const CHANGE_VERBS = [
  'crea', 'crear', 'agrega', 'agregar', 'anade', 'anadir', 'incluye', 'incluir', 'inserta', 'insertar',
  'elimina', 'eliminar', 'borra', 'borrar', 'quita', 'quitar', 'remueve', 'remover', 'saca', 'sacar',
  'renombra', 'renombrar', 'cambia', 'cambiar', 'modifica', 'modificar', 'actualiza', 'actualizar',
  'transforma', 'transformar', 'convierte', 'convertir', 'relaciona', 'relacionar', 'conecta', 'conectar',
  'une', 'unir', 'asocia', 'asociar', 'vincula', 'vincular', 'ordena', 'ordenar', 'organiza', 'organizar',
  'reorganiza', 'reorganizar', 'acomoda', 'acomodar', 'genera', 'generar', 'pon', 'poner', 'coloca', 'colocar',
  'hereda', 'heredar', 'aplica', 'aplicar', 'haz', 'hacer', 'implementa', 'implementar', 'completa', 'completar',
  'construye', 'construir', 'arma', 'armar', 'modela', 'modelar', 'disena', 'disenar', 'dibuja', 'dibujar',
  'desarrolla', 'desarrollar', 'procede', 'proceder', 'corrige', 'corregir', 'arregla', 'arreglar', 'mejora', 'mejorar',
  'avanza', 'avanzar', 'avancemos', 'empieza', 'empecemos', 'comienza', 'comencemos',
];

const PRONOUNS = '(?:me|nos|se|le|les|lo|la|los|las)?(?:lo|la|los|las)?';

const VERB_PATTERN = new RegExp(
  `(?:^|[^\\p{L}])(?:(?:${CHANGE_VERBS.join('|')})${PRONOUNS}|hace(?:me|nos|le|les|lo|la|los|las)(?:lo|la|los|las)?)(?![\\p{L}])`,
  'iu',
);

/**
 * "realiza" is also what a class does ("¿un cliente realiza pedidos?"), so it
 * only counts as an order when it opens the sentence or follows a request.
 */
const ORDER_OPENING =
  '(?:^|[,.;:!?¡]\\s*|(?:hola+|holis+|por\\s*favor|porfa|ahora|quiero|necesito|puedes|podrias|ayudas? a|ayudame a|vamos a)\\s+)';
const REALIZA_PATTERN = new RegExp(`${ORDER_OPENING}realizar?${PRONOUNS}\\s+\\p{L}`, 'iu');

/**
 * "hagamos un sistema", "agreguemos la clase Pago", "quiero que me hagas…": the
 * way a team talks to its moderator. "no agreguemos nada" is not an order, and
 * "creemos" only counts before an article ("creemos que está bien" is an opinion).
 */
const BUILD_TOGETHER =
  '(?:hagamos|armemos|generemos|disenemos|modelemos|dibujemos|desarrollemos|construyamos|realicemos|creemos(?=\\s+(?:un|una|otro|otra)\\s))';
const EDIT_TOGETHER =
  '(?:agreguemos|anadamos|incluyamos|insertemos|eliminemos|borremos|quitemos|saquemos|renombremos|cambiemos|modifiquemos|actualicemos|' +
  'relacionemos|conectemos|unamos|asociemos|vinculemos|ordenemos|organicemos|pongamos|coloquemos|apliquemos|implementemos|completemos|' +
  'corrijamos|arreglemos|mejoremos)';
const BUILD_FOR_ME =
  '(?:que\\s+(?:(?:me|nos|lo|la|los|las)\\s+)?(?:hagas|armes|generes|disenes|modeles|dibujes|desarrolles|construyas|realices|crees))';
const EDIT_FOR_ME =
  '(?:que\\s+(?:(?:me|nos|le|les|lo|la|los|las)\\s+)?(?:agregues|anadas|incluyas|elimines|borres|quites|renombres|cambies|modifiques|conectes|ordenes|pongas|coloques|completes|corrijas|arregles|mejores))';
const TOGETHER_PATTERN = new RegExp(
  `(?<!(?:^|[^\\p{L}])no\\s+)(?<!\\p{L})(?:(?:${BUILD_TOGETHER}|${EDIT_TOGETHER}|hagamo|agreguemo|eliminemo|borremo|quitemo)${PRONOUNS}|${BUILD_FOR_ME}|${EDIT_FOR_ME})(?!\\p{L})`,
  'iu',
);

/** "con 10 clases", "que sean seis clases": completes the project asked for before. */
const CLASS_COUNT_PATTERN =
  /(?:^|[^\p{L}\d])(\d{1,2}|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\s+clases(?!\p{L})/iu;
const COUNT_FOLLOW_UP = /^(?:pero\s+)?(?:con|de|que sean|que tenga)\s+(?:unas?\s+)?\S+\s+clases(?!\p{L})/iu;
const DELETE_PATTERN = new RegExp(
  `(?:^|[^\\p{L}])(?:(?:elimina|borra|quita|remueve|saca)r?${PRONOUNS}|eliminemos|borremos|quitemos|saquemos|elimines|borres|quites)(?!\\p{L})`,
  'iu',
);

/**
 * "sí, hazlo" / "dale" / "ok, adelante" — answering a change the moderator proposed.
 * A bare "si …" without accent usually opens a conditional ("si agrego X, ¿qué
 * pasa?"), so it only counts as a confirmation when followed by punctuation,
 * "por favor"/"porfavor" or the end of the message.
 */
const CONFIRMATION_PATTERN =
  /^[\s¡!]*(sí|si(?=\s*([,.!]|por\s*favor|$))|ok(ay)?|dale|claro|de acuerdo|perfecto|confirmo|adelante|listo)(?=[\s,.!¡]|$)/iu;

const CONFIRMATION_WORD =
  '(?:si+|ok(?:ay)?|dale|claro|de acuerdo|perfecto|confirmo|adelante|listo|bueno|ya|(?:haz|hace|aplica|crea|agrega|realiza|procede)(?:lo|la|los|las)?|hagamos(?:lo|la|los|las)?|por\\s*favor|porfa)';
const BARE_CONFIRMATION = new RegExp(
  `^[\\s¡!]*${CONFIRMATION_WORD}(?:[\\s,.!¡]+${CONFIRMATION_WORD})*[\\s,.!]*$`,
  'iu',
);

/** Lowercase, without accents: "Añádele" → "anadele". */
function plain(message: string): string {
  return message.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

export function isExplicitChangeRequest(message: string): boolean {
  const text = plain(message);
  return (
    VERB_PATTERN.test(text) ||
    REALIZA_PATTERN.test(text) ||
    TOGETHER_PATTERN.test(text) ||
    COUNT_FOLLOW_UP.test(text) ||
    WANTED_PROJECT_PATTERN.test(text) ||
    CONFIRMATION_PATTERN.test(message.normalize('NFC').trim())
  );
}

export type RequestKind = 'QUESTION' | 'CHANGE' | 'REVIEW' | 'PROJECT';

const PROJECT_NOUN =
  '(?:(?:nuevo|pequeno|sencillo|simple|buen)\\s+)?(?:diagrama|proyecto|sistema|modelo)(?!\\p{L})';

/** "crea un diagrama…", "haceme el proyecto…", "modela un sistema…" — not "crea la clase Sistema". */
const PROJECT_PATTERN = new RegExp(
  `(?:^|[^\\p{L}])(?:crear?|generar?|armar?|disenar?|modelar?|dibujar?|desarrollar?|haz|hacer?|construye|construir)${PRONOUNS}` +
    `\\s+(?:(?:un|una|el|la|mi|nuestro|nuestra|otro)\\s+)?${PROJECT_NOUN}`,
  'iu',
);
const REALIZA_PROJECT_PATTERN = new RegExp(
  `${ORDER_OPENING}realizar?${PRONOUNS}\\s+(?:(?:un|una|el|la|mi|nuestro|otro)\\s+)?${PROJECT_NOUN}`,
  'iu',
);
/** "hagamos un sistema sencillo de compra y venta", "quiero que me hagas un sistema…". */
const TOGETHER_PROJECT_PATTERN = new RegExp(
  `(?<!(?:^|[^\\p{L}])no\\s+)(?<!\\p{L})(?:${BUILD_TOGETHER}|${BUILD_FOR_ME})\\s+(?:(?:un|una|el|la|mi|nuestro|nuestra|otro)\\s+)?${PROJECT_NOUN}`,
  'iu',
);
/** "quiero un sistema de ventas", "dame un diagrama de…". */
const WANTED_PROJECT_PATTERN = new RegExp(
  `(?:^|[^\\p{L}])(?:quiero|necesito|dame|quisiera)\\s+(?:un|otro)\\s+${PROJECT_NOUN}`,
  'iu',
);

const REVIEW_PATTERN =
  /(^|[^\p{L}])(revisa|revisar|revisalo|revises|revision|evalua|evaluar|analiza|analizar|audita|auditar|que problemas|que errores|esta bien)([^\p{L}]|$)/iu;

/** What the person wants from the moderator; decides the extra context and limits of the call. */
export function classifyRequest(message: string): RequestKind {
  const text = plain(message);
  if (
    PROJECT_PATTERN.test(text) ||
    REALIZA_PROJECT_PATTERN.test(text) ||
    TOGETHER_PROJECT_PATTERN.test(text) ||
    WANTED_PROJECT_PATTERN.test(text)
  ) {
    return 'PROJECT';
  }
  if (REVIEW_PATTERN.test(text)) return 'REVIEW';
  if (!isExplicitChangeRequest(message)) return 'QUESTION';
  return asksForManyClasses(text) && !DELETE_PATTERN.test(text) ? 'PROJECT' : 'CHANGE';
}

/** Four classes or more in one message is a whole model, not a single change. */
function asksForManyClasses(text: string): boolean {
  const count = CLASS_COUNT_PATTERN.exec(text)?.[1];
  return count !== undefined && !(Number(count) < 4);
}

/** The whole message is a "sí, hazlo": it says nothing about WHAT to do. */
export function isBareConfirmation(message: string): boolean {
  return BARE_CONFIRMATION.test(plain(message));
}

export interface ThreadMessage {
  isAiResponse: boolean;
  text: string;
  appliedOperationsCount: number;
}

/**
 * What a "sí, hazlo" confirms: the person's last real request, if it asked for
 * a change and nothing was applied since. Undefined when there is nothing
 * pending (then the confirmation answers the moderator's own last proposal).
 */
export function pendingRequest(thread: ThreadMessage[]): string | undefined {
  for (const message of [...thread].reverse()) {
    if (message.isAiResponse) {
      if (message.appliedOperationsCount > 0) return undefined;
    } else if (!isBareConfirmation(message.text)) {
      return isExplicitChangeRequest(message.text) ? message.text : undefined;
    }
  }
  return undefined;
}
