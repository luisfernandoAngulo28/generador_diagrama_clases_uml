import { describe, expect, it } from 'vitest';
import { fulfillsRequest, providerReason } from './moderator.service.js';

describe('providerReason (por qué respondió Gemini, para la etiqueta del chat)', () => {
  it('no da motivo cuando respondió la IA local', () => {
    expect(providerReason('OLLAMA_LOCAL', false, true)).toBeUndefined();
    expect(providerReason('OLLAMA_LOCAL', true, true)).toBeUndefined();
  });

  it('un proyecto completo va a Gemini aunque la IA local vaya primero', () => {
    expect(providerReason('GEMINI_CLOUD', true, true)).toBe('PROJECT');
  });

  it('con la IA local primero, Gemini en un pedido normal es el respaldo', () => {
    expect(providerReason('GEMINI_CLOUD', false, true)).toBe('FALLBACK');
  });

  it('en el servidor (Gemini primero) lo dice así, no como respaldo', () => {
    expect(providerReason('GEMINI_CLOUD', false, false)).toBe('CLOUD_PRIMARY');
  });
});

describe('fulfillsRequest (¿la IA local hizo lo pedido?)', () => {
  const create = { op: 'CREATE_CLASS' as const, name: 'Pago', attributes: [] };

  it('un cambio respondido solo con palabras no vale', () => {
    expect(fulfillsRequest('CHANGE', 'agrega la clase Pago', { reply: 'Claro, aquí tienes', operations: [] })).toBe(false);
    expect(fulfillsRequest('CHANGE', 'agrega la clase Pago', { reply: 'ok', operations: [create] })).toBe(true);
  });

  it('si pidió relacionar, tiene que haber una relación', () => {
    expect(fulfillsRequest('CHANGE', 'agrega Pago y relaciónala con Venta', { reply: 'ok', operations: [create] })).toBe(false);
  });

  it('una pregunta no necesita operaciones', () => {
    expect(fulfillsRequest('QUESTION', '¿Qué es una herencia?', { reply: '…', operations: [] })).toBe(true);
  });

  it('la etiqueta dice que Gemini apoyó a la IA local, solo donde hay IA local', () => {
    expect(providerReason('GEMINI_CLOUD', false, true, true)).toBe('ASSIST');
    expect(providerReason('GEMINI_CLOUD', false, false, true)).toBe('CLOUD_PRIMARY');
  });
});
