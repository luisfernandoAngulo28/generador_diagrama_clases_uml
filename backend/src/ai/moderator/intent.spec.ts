import { describe, expect, it } from 'vitest';
import { classifyRequest, continuesPendingRequest, dependsOnConversation, isBareConfirmation, isExplicitChangeRequest, pendingRequest } from './intent.js';

describe('isExplicitChangeRequest', () => {
  it.each([
    'Agrega una clase Producto con nombre y precio',
    'Crea la clase Factura',
    'relaciónala muchos a muchos con Pedido',
    '¿Puedes eliminar la clase Cliente?',
    'Quiero que renombres... no, renombra Pedido a Orden',
    'Ordena el diagrama por favor',
    'Añade el atributo total a Pedido',
    'Avancemos con el modelo de la cafetería',
    'Transforma NuevaClase en Cliente',
    'Sí, hazlo',
    'si porfavor',
    'si, adelante',
    'dale',
    'Ok, perfecto',
    // Real messages of the production chat (20-22/12/2026) that were wrongly discarded.
    'realiza una clase cliente con sus atributos',
    'borrame todas las clases',
    'colocale su relaciones correctas',
    'agregame todo lo que sea necesario',
    'haceme una clase Venta',
    'holaa realiza la clase Pedido',
    'anade su relacion',
    'agreguemos la clase Pago',
    'agreguémosle un atributo total a Pedido',
    'hagámoslo',
    'quiero que me agregues la clase Pago',
  ])('detects a change request: %s', (msg) => {
    expect(isExplicitChangeRequest(msg)).toBe(true);
  });

  it.each([
    '¿Qué es un atributo derivado?',
    '¿Quién creó la clase Pedido y qué le agregó después?',
    '¿Y cómo se representaría eso que me explicaste antes en nuestro diagrama?',
    '¿Es correcta la relación entre Cliente y Pedido?',
    'Explícame la diferencia entre agregación y composición',
    'si quito la clase Pago, ¿qué relaciones se pierden?',
    'Sigo sin entender la herencia',
    '¿Un cliente realiza muchos pedidos?',
    '¿Qué hace la clase Pedido?',
    '¿Quién agregó el atributo total?',
    'creemos que el diagrama está bien',
    'no agreguemos nada todavía',
    '¿crees que falta una clase?',
    '¿qué pasa si eliminamos Pago?',
    'no',
  ])('treats as a question: %s', (msg) => {
    expect(isExplicitChangeRequest(msg)).toBe(false);
  });
});

describe('classifyRequest', () => {
  it.each([
    'hola crea un diagrama de clases para una cafeteria',
    'Crea el diagrama de clases completo para un sistema de biblioteca',
    'hazme un proyecto de ventas',
    'Modela un sistema de hospital',
    'haceme un sistema completo',
    'Realiza un sistema de ventas con 10 clases',
    'realiza un diagrama de sistema de colegio',
    'realiza un sistema de venta y elimina la clase NuevaClase',
    'agregame todo lo que sea necesario para que sean 10 clases',
    'con 10 clases',
    'quiero un sistema de ventas',
    // Local chat, 22/12/2026: the small model only said hello back.
    'holaa  hagamos un sistema sencillo de compra y venta',
    'creemos un sistema de ventas',
    'quiero que me hagas un pequeño sistema de ventas',
    'armemos el diagrama de una veterinaria',
  ])('whole project: %s', (msg) => {
    expect(classifyRequest(msg)).toBe('PROJECT');
  });

  it.each(['Revisa nuestro diagrama: dime qué problemas de modelado ves', '¿Qué errores tiene el diagrama?', 'analiza el modelo'])(
    'review: %s',
    (msg) => {
      expect(classifyRequest(msg)).toBe('REVIEW');
    },
  );

  it.each(['Crea la clase Sistema', 'Agrega la clase Factura al diagrama', 'Ordena el diagrama', 'corrige el nombre de Pedido', 'elimina las 5 clases', 'eliminemos las 5 clases', 'hagamos la clase Pago', 'Añade una clase para un sistema de venta', 'agrega 2 clases'])(
    'single change, not a project: %s',
    (msg) => {
      expect(classifyRequest(msg)).toBe('CHANGE');
    },
  );

  it('a plain question stays a question', () => {
    expect(classifyRequest('¿Qué es un atributo derivado?')).toBe('QUESTION');
    expect(classifyRequest('¿Qué hizo cada integrante del equipo en este diagrama últimamente?')).toBe('QUESTION');
  });
});

describe('confirmations', () => {
  it.each(['si hazlo', 'sí, hazlo', 'si', 'dale', 'ok, adelante', 'si porfavor', 'Hazlo'])('bare: %s', (msg) => {
    expect(isBareConfirmation(msg)).toBe(true);
  });

  it.each(['si, agrega la clase Pago', 'no', 'si quito la clase Pago, ¿qué pasa?', 'realiza un sistema de ventas'])(
    'not bare: %s',
    (msg) => {
      expect(isBareConfirmation(msg)).toBe(false);
    },
  );

  const user = (text: string) => ({ isAiResponse: false, text, appliedOperationsCount: 0 });
  const ai = (appliedOperationsCount: number) => ({ isAiResponse: true, text: '…', appliedOperationsCount });

  it('recovers the pending request, even after several "si hazlo"', () => {
    expect(pendingRequest([user('realiza un sistema de ventas'), ai(0)])).toBe('realiza un sistema de ventas');
    expect(pendingRequest([user('realiza un sistema de ventas'), ai(0), user('si hazlo'), ai(0)])).toBe(
      'realiza un sistema de ventas',
    );
  });

  it('a "si" recovers "hagamos un sistema"', () => {
    const request = 'holaa hagamos un sistema sencillo de compra y venta';
    expect(pendingRequest([user(request), ai(0)])).toBe(request);
  });

  it('does not repeat a request that was already applied, nor a question', () => {
    expect(pendingRequest([user('agrega la clase Pago'), ai(1)])).toBeUndefined();
    expect(pendingRequest([user('¿Qué es una herencia?'), ai(0)])).toBeUndefined();
    expect(pendingRequest([])).toBeUndefined();
  });
});

describe('following the conversation (local chat of 22/12/2026)', () => {
  const user = (text: string) => ({ isAiResponse: false, text, appliedOperationsCount: 0 });
  const ai = (appliedOperationsCount: number) => ({ isAiResponse: true, text: '…', appliedOperationsCount });
  const SYSTEM = 'holaa  hagamos un sistema sencillo de compra y venta';

  it.each(['continua con el sistema', 'si continua', 'si crealo porfavor', 'si agregalo porfavor me ayudas', 'nombre precio hacelo porfavor', 'no la veo', 'no hiciste nada', 'no se creo'])(
    'depends on what was said before: %s',
    (msg) => {
      expect(dependsOnConversation(msg)).toBe(true);
    },
  );

  it.each(['agrega la clase Pago', 'agregale los atributos nombre y precio a Producto', '¿Qué es una herencia?', 'gracias', 'realiza un sistema de ventas'])(
    'stands on its own: %s',
    (msg) => {
      expect(dependsOnConversation(msg)).toBe(false);
    },
  );

  it('keeps the request alive with the details given later', () => {
    const detail = 'si una de compra y venta porfavor con los atributos sencillos porfavor';
    expect(continuesPendingRequest(detail)).toBe(true);
    const pending = pendingRequest([user(SYSTEM), ai(0), user('si'), ai(0), user(detail), ai(0), user('no la veo'), ai(0)]);
    expect(pending).toContain(SYSTEM);
    expect(pending).toContain(detail);
    expect(classifyRequest(pending!)).toBe('PROJECT');
  });

  it.each(['gracias', 'hola', 'no', 'mejor no', 'espera', 'no entiendo', '¿qué es una clase?', 'Sigo sin entender la herencia', 'elimina la clase Pago'])(
    'does not reopen a pending request: %s',
    (msg) => {
      expect(continuesPendingRequest(msg)).toBe(false);
    },
  );

  it('forgets it once something was applied', () => {
    expect(pendingRequest([user(SYSTEM), ai(7), user('continua'), ai(0)])).toBeUndefined();
  });
});
