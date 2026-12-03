# Sección 2. Registro del desarrollo (evidencia del proceso)

> Sección obligatoria del documento SDD del 2do Parcial. Todos los datos de
> esta sección salen del historial real del repositorio
> (`git log`) y de pruebas ejecutadas; las fechas son las de los commits.
> Donde dice *(Captura N)*, insertar la imagen indicada con su fecha visible.

---

## 2.1 Ciclos del Proceso Unificado y forma de trabajo

### 2.1.1 Ciclos, fases y flujos de trabajo

El proyecto siguió el ciclo de vida del Proceso Unificado (capítulo 7 de la Parte 1) en **dos ciclos**. El Ciclo 1 corresponde al 1er Parcial y entregó la herramienta CASE base. El Ciclo 2 corresponde al 2do Parcial y entregó la IA multifuncional, NoSQL y el visor móvil. Cada ciclo recorrió las cuatro fases, y en cada fase se trabajaron los cinco flujos con distinta intensidad. Las fechas son las de los commits.

**Ciclo 1 — 1er Parcial (30/08/2026 al 23/09/2026)**

| Fase | Fechas | Flujos con más trabajo | Resultado (hito) | Dónde está en el documento |
|---|---|---|---|---|
| **Inicio** | 30/08 | Requisitos | Perfil, alcance, actores y casos de uso CU1–CU12 priorizados | Perfil; Captura de requisitos |
| **Elaboración** | 30/08 – 06/09 | Requisitos, Análisis, Diseño | Casos de uso detallados, diagramas de comunicación, clases de análisis, arquitectura y datos lógicos | Análisis; Diseño |
| **Construcción** | 30/08 – 06/09 | Implementación, Prueba | Lienzo UML, generador Spring Boot, chat IA, colaboración en tiempo real y pruebas unitarias | Implementación; Pruebas |
| **Transición** | 06/09 – 23/09 | Prueba, despliegue | Despliegue en AWS con HTTPS, plan B local, IA offline verificada en un teléfono real | Pruebas; Anexo A |

**Ciclo 2 — 2do Parcial (17/10/2026 al 10/11/2026)**

| Fase | Fechas | Flujos con más trabajo | Resultado (hito) | Dónde está en el documento |
|---|---|---|---|---|
| **Inicio** | 17/10 | Requisitos | Plan del 2do Parcial, nuevos actores, casos de uso CU13–CU20 y modelo de casos de uso por ciclo | Perfil (2do Parcial); Captura de requisitos |
| **Elaboración** | 17/10 | Análisis, Diseño | Diagramas de comunicación CU13–CU20, clases de análisis, arquitectura de despliegue, componentes, persistencia políglota y motor de IA híbrido | Análisis; Diseño detallado del Segundo Ciclo |
| **Construcción** | 17/10 – 02/11 | Implementación, Prueba | MongoDB con autoría, motor híbrido, chat grupal, visor Flutter, ejecutor configurable, modelo propio de Ollama, Modo IA e IA multifuncional | Implementación — Segundo Ciclo; 7.3 |
| **Transición** | 02/11 – 10/11 | Prueba, despliegue | Prueba de regresión del 1er Parcial, despliegue en AWS, documento final y defensa | 7.4; Anexo A |

En el Ciclo 2 las fases de Inicio y Elaboración fueron cortas porque la arquitectura del Ciclo 1 ya estaba probada: el nuevo ciclo la extendió (MongoDB, motor híbrido, visor) en lugar de rehacerla.

### 2.1.2 Control de versiones y forma de trabajo

- **Repositorio:** `github.com/luisfernandoAngulo28/generador_diagrama_clases_uml`
  (Git + GitHub), con historial completo desde el inicio del proyecto.
- **Volumen:** **89 commits** entre el **30/08/2026** y el **17/10/2026** (hasta `b014a42`; 79 del 1er Parcial y 10 del 2do).
- **Ramas:**
  - El 1er Parcial se desarrolló sobre `main`.
  - El 2do Parcial se aisló en la rama **`feat/mongodb-autoria`** para no
    romper lo ya evaluado.
  - Esa rama se integra mediante el **Pull Request #1**, que GitHub reporta sin
    conflictos con `main`.
- **Convención de mensajes:** desde septiembre se usa *Conventional Commits*
  (`feat:`, `fix:`, `perf:`, `docs:`). Cada commit del 2do Parcial explica
  **qué** cambió y **por qué**.
- **Planificación:** `PLAN_EVOLUCION_2DO_PARCIAL.md` y
  `CONTEXTO_CLAUDE_2DO_PARCIAL.md` (cronograma de 4 semanas y checklist), y
  `PLAN_SEMANA1_MONGODB.md` (diseño de la migración antes de escribir código).

![Captura 1: historial de commits de la rama feat/mongodb-autoria en GitHub.](docs/documento_final/img/evidencias/github_commits.jpg){width=5.5in}

![Captura 2: el Pull Request #1, que integra los commits de feat/mongodb-autoria en main.](docs/documento_final/img/evidencias/github_pr1.jpg){width=5.5in}

---

## 2.2 Línea de tiempo del 1er Parcial (base del proyecto)

| Semana (ISO) | Fechas | Commits | Funcionalidades entregadas |
|---|---|---|---|
| W35 | 30 ago | 8 | Lienzo UML, generador Spring Boot, chat IA, colaboración en tiempo real (Socket.io), dictado por voz, foto de pizarra a diagrama, exportación XMI, plantilla Flutter |
| W36 | 31 ago – 06 sep | 56 | Documentación PUDS con 28 diagramas, validación y normalización del modelo, despliegue en AWS (Docker Compose), tests unitarios, tour de onboarding, estereotipos «enum», «abstract» e «interface», bloqueo por clase, deshacer/rehacer, plantillas tipo EA, autenticación JWT, notación UML 2.5, bitácora de cambios, adjuntos en S3, HTTPS con Let's Encrypt en DuckDNS, Swagger y Docker en el ZIP generado |
| W37–W38 | 12–20 sep | 4 | Plan B local: pila completa sin AWS e IA local con Ollama; reintento ante errores 503 de Gemini |
| W39 | 21–23 sep | 11 | Verificación de IA offline en dispositivo físico, estándar de codificación, métricas OO, diagramas de secuencia, BDD, mock API, gestión de usuarios, importación del XMI de Enterprise Architect |

---

## 2.3 Registro del 2do Parcial: plan vs. ejecución real

El cronograma planificado distribuía el trabajo en cuatro semanas (17/10 al
10/11). En la práctica, las cuatro etapas se implementaron y verificaron
el **17/10/2026**, como muestran las fechas de los commits. El tiempo restante
hasta la entrega queda para la documentación, el despliegue y el simulacro.

| Etapa del plan | Commit | Fecha | Funcionalidad implementada | Cómo se verificó |
|---|---|---|---|---|
| Preparación | `3ede0cd` | 17/10 | Plan del 2do Parcial, diagramas de actores y EMCU por ciclo | Revisión del plan |
| **Semana 1** — MongoDB, autoría y sesiones | `cfdd410` | 17/10 | Persistencia políglota (Mongo + PostgreSQL), autoría granular por clase, atributo y relación, bitácora estructurada, sesiones continuas, JWT en Socket.io, script de migración | 7 tests nuevos de autoría; migración real de 8 diagramas y 55 entradas de historial (idempotente); prueba E2E de las funciones del 1er Parcial: XMI de ida y vuelta, ZIP del generador, locks |
| Semana 1 (ajuste) | `803ab14` | 17/10 | nginx enruta `/sessions` | Pila Docker completa probada detrás de nginx |
| **Semana 2** — motor IA híbrido | `914167e` | 17/10 | `HybridAiProvider` (Ollama ↔ Gemini), System Prompt del moderador con contexto dual, `POST /ai/moderator/:id` | 12 tests (motor y prompt); preguntas reales teórica, de contexto, de seguimiento y de acción |
| Semana 2 (configuración) | `a53a264` | 17/10 | `AI_PROVIDER=hybrid` documentado | — |
| Semana 2 (rendimiento) | `679ed16` | 17/10 | Prompt lite para el modelo local; filtros deterministas | Medición de latencia en CPU (ver 2.4.2); 14 tests nuevos |
| Semana 2 (orden configurable) | `602a785` | 17/10 | `AI_HYBRID_ORDER` cloud-first/local-first; precalentamiento de Ollama | 4 tests nuevos; tres escenarios reales (ver 2.4.2) |
| **Semana 3** — chat grupal | `814d912` | 17/10 | `chat:send` / `chat:new-message` / `ai:status`, ChatPanel público con badge del proveedor, autoría en vivo en el inspector | Prueba en navegador con dos usuarios simultáneos (ver 2.4.3) |
| **Semana 4** — visor Flutter | `e5eeae3` | 17/10 | `UmlViewerScreen` de solo lectura con chat y notificaciones locales | `flutter analyze` sin problemas; versión web probada contra el backend; `flutter build apk --release` exitoso |
| Documentación | `b014a42` | 17/10 | Sección 1 del SDD (fundamentación teórica) | Cada afirmación referida a un archivo del código |
| Despliegue en AWS | `90f081a` | 17/10 | MongoDB en el VPS, migración y nueva Elastic IP | Dominio, TLS y WebSocket verificados en producción |
| Corrección en producción | `4daba22` | 17/10 | Renombres encadenados y confirmaciones ("sí, hazlo") | 8 tests nuevos; prueba real en producción (Capturas 6 y 12) |
| **Ejecutor configurable** | `d003cf8` | 18/10 | Interruptor por sala «IA edita el lienzo» / «IA solo sugiere» (`ai:settings`, `applyCanvasPolicy`) | 8 tests nuevos; prueba local con Ollama en ambos modos |
| **Modelo propio en Ollama** | `83e4e9e` | 18/10 | `moderador-uml`: Modelfile generado desde el código, `npm run ollama:modelo`, respaldo a qwen2.5 base | 4 tests nuevos; respuesta real en el chat con «Ollama Local» |
| **Modo IA** | `fee2261` | 02/11 | Vista propia por persona: barra compacta, chat al centro con accesos directos (revisar, crear proyecto, explicar, qué hizo el equipo) y el diagrama como vista previa en vivo de solo lectura | Prueba en navegador a 1100 px y 375 px: sin scroll horizontal, se recuerda al recargar y se sale al lienzo normal |
| **Generador según OMT** | `e4b9fbd` | 05/11 | La base del backend generado la crea solo el ORM; herencia JOINED; agregación y composición con su semántica UML; `data.sql` sobre las mismas tablas | Proyecto generado levantado con PostgreSQL (ver 2.4.7) |
| **Historial de versiones** | `557acef` | 05/11 | Una foto del modelo por sesión de edición (colección `diagram_versions`); *Archivo → Historial de versiones* con **Restaurar**, que crea una versión nueva y queda en la bitácora | 6 tests nuevos; prueba de punta a punta por API y en el navegador (ver 2.4.8) |
| **Redespliegue en AWS** | `2e2a05a` | 07/11 | Cuenta nueva: la organización solo permite EC2 en **us-east-2 (Ohio)**. Servidor, IP fija, bucket y usuarios IAM nuevos (uno para desplegar y otro, solo del bucket, para la app); 2 GB de swap | Datos restaurados (13 diagramas, 210 entradas de bitácora, 88 mensajes); HTTPS válido; subida, descarga y borrado en S3 desde el backend |
| **IA multifuncional** | `4150960` | 02/11 | Revisiones con los resultados reales del validador, proyecto completo de una sola vez, y respuestas sin notas técnicas cuando nadie pidió un cambio | 17 tests nuevos; prueba real con Gemini y con Ollama, y con un segundo usuario conectado |

**Tamaño del cambio del 2do Parcial:** 94 archivos, **+8.673 / −252 líneas** (`348f1aa..b014a42`).

---

## 2.4 Evidencias de pruebas funcionales

### 2.4.1 Pruebas automatizadas

- **Backend:** **152 pruebas unitarias en 22 archivos, todas aprobadas**
  (`npx vitest run`, 02/11/2026; la Captura 3 muestra la corrida del 17/10,
  con 117, antes del interruptor configurable). Cubren el generador y sus plantillas,
  validación, XMI, autoría y bitácora (`authorship.util.spec.ts`), saneamiento
  del modelo, motor híbrido (`hybrid.provider.spec.ts`), prompt del moderador,
  detección de pedidos explícitos y validación de operaciones de la IA.
- **Frontend:** compilación TypeScript y build de Vite sin errores; linter sin
  advertencias nuevas.
- **Flutter:** `flutter analyze` sin problemas en el código nuevo; APK de
  release compilado.

![Captura 3: salida de `npx vitest run` en el backend: 19 archivos y 117 pruebas aprobadas.](docs/documento_final/img/evidencias/vitest_117.jpg){width=5.8in}

### 2.4.2 Motor de IA híbrido — mediciones reales (laptop del equipo, CPU)

| Escenario | Proveedor que respondió | Tiempo |
|---|---|---|
| `cloud-first` (por defecto) | Gemini Cloud | 4,3 s |
| Gemini falla → respaldo automático | Ollama Local | 13,5 s |
| `local-first`, modelo precalentado | Ollama Local | 5,0 s |
| Modelo local con el prompt completo (antes de optimizar) | Ollama Local | 36–79 s |
| Modelo local con prompt lite + caché (después) | Ollama Local | 5–18 s |

Comprobaciones de comportamiento del moderador:
- **Nombra a quien pregunta:** *"Trevor, un atributo derivado es…"*.
- **Contexto grupal:** respondió *"la clase Pedido fue creada por Marco…"*
  leyendo la bitácora.
- **Contexto individual:** *"como te comenté antes…"*.
- **Acción solo a pedido:** ante *"Agrega una clase Producto… muchos a muchos
  con Pedido"* propuso `CREATE_CLASS` + `MANY_TO_MANY`. Ante preguntas, cero
  operaciones.

![Captura 4: log del backend local (AI_HYBRID_ORDER=local-first) con el precalentamiento del modelo y los tiempos de cada respuesta de Ollama.](docs/documento_final/img/evidencias/ollama_log.png){width=6in}

![Captura 5: el Moderador IA responde con el modelo local (badge «Ollama Local»); en producción la misma vista muestra «Gemini Cloud» (Captura 6).](docs/documento_final/img/evidencias/ollama_badge.jpg){width=6in}

### 2.4.3 Prueba de colaboración con dos usuarios (navegador)

Dos sesiones simultáneas (Marco y Luis) sobre el mismo diagrama:
1. Luis pide a la IA crear `Producto` con relación N:M a `Pedido`.
2. La pestaña de Marco muestra en vivo *"La IA está pensando la respuesta
   para Luis"*, la respuesta *"Moderador IA → Luis"* y la clase nueva en su lienzo.
3. El inspector de Marco muestra *"Creada por Luis · vía IA"*.
4. La bitácora registra *"Luis: Creó la clase Producto (vía IA)"*, sin
   entradas falsas.
5. La barra indica **"2 conectados"**.

![Captura 6: chat público en producción. Fernando pide un cambio y el Moderador IA lo aplica en el lienzo ("3 cambios en el lienzo", Gemini Cloud).](docs/documento_final/img/evidencias/prod_moderador_cambios.jpg){width=6in}

![Captura 7: inspector de la clase Cliente con su autoría: creada por Luis y editada por Fernando vía IA, con los atributos agregados por el moderador.](docs/documento_final/img/evidencias/prod_inspector_autoria.jpg){width=6in}

### 2.4.4 Visor móvil en tiempo real

Con el visor Flutter abierto en el diagrama, Marco pidió desde la web
*"Agrega el atributo fecha de tipo LocalDate a Pedido"*. **Sin recargar**, el
móvil mostró:
- el atributo nuevo;
- el chat actualizado (de 2 a 4 mensajes);
- *"2 en la sala"*;
- en la hoja de detalle de `Producto`, *"Creada por: Luis · vía IA"*.

![Captura 8: visor Flutter en vista móvil (375×812): el diagrama en solo lectura con «2 en la sala» y la pestaña de chat con la respuesta del Moderador IA.](docs/documento_final/img/evidencias/flutter_visor.png){width=5.2in}

---

### 2.4.5 Prueba de regresión del 1er Parcial (18/10/2026)

Regla de oro del enunciado: *todo lo del 1er Parcial debe seguir funcionando*.
Se volvió a probar sobre el diagrama del restaurante (6 clases, 5 relaciones),
con la versión que incluye el Moderador IA:

| Función del 1er Parcial | Cómo se probó | Resultado |
|---|---|---|
| Exportar e importar XMI (Enterprise Architect) | `GET /diagrams/:id/xmi` → `POST /diagrams/import-xmi` | Correcto: ida y vuelta idéntica: 6 clases con sus atributos y 5 relaciones del mismo tipo |
| Generar el backend Spring Boot | ZIP del generador → `docker compose up` (PostgreSQL + Spring Boot) | Correcto: compila y arranca; Swagger en `/swagger-ui.html` |
| Probar con Postman | Las 30 requests de la colección generada, en orden (como el *Runner*) | Correcto: **30/30 con 2xx** (CRUD de las 6 entidades, incluida `Reserva`, creada por la IA) |
| Edición del diagrama por chat | Chat del equipo con pedidos explícitos | Correcto: probado en producción (Capturas 5 y 6) |
| Dictado por voz | Luis dictó "Agrega la clase factura con número y total" en el chat del equipo, en producción | Correcto: la IA respondió por su nombre y creó `Factura` (Figura A.4b) |
| Foto de pizarra | *Archivo → Foto de pizarra (IA)* con un diagrama dibujado a mano, en producción | Correcto: reconoció 5 clases con sus atributos y relaciones (Figura A.4a) |

**Limitación heredada del 1er Parcial, corregida el 05/11/2026:** los datos de
`data.sql` se cargaban en las tablas de un `schema.sql` propio (`cliente`) y no
en las que mapea JPA (`clientes`), así que la API arrancaba vacía. Ahora la base
la crea solo el ORM y `data.sql` usa las mismas tablas y claves foráneas que las
entidades (defecto 13; prueba completa en 2.4.7).

### 2.4.6 Modo IA e IA multifuncional (02/11/2026)

| Pedido | Motor | Tiempo | Resultado |
|---|---|---|---|
| "Crea el diagrama de clases completo para un sistema de biblioteca" | Gemini | 3 s | Correcto: 5 clases con PK y atributos, 4 relaciones, diagrama ordenado |
| "…para un sistema de veterinaria", desde el Modo IA | Gemini | < 10 s | Correcto: 4 clases y 3 relaciones en la vista previa; guardado con autoría "vía IA" y recibido en vivo por un segundo usuario conectado |
| "Revisa nuestro diagrama…" | Ollama | 38 s | Correcto: observación del modelo más el resultado real del validador, escrito por el servidor |
| "Crea el diagrama completo…", **sin internet** | Ollama | 25 s | Parcial: solo 2 clases |

**Limitación conocida:** el modelo local (qwen2.5 de 1,5 mil millones de parámetros, en CPU) no alcanza para modelar un
sistema completo. Por eso, en estos pedidos el motor híbrido intenta primero con la nube aunque el orden sea
`local-first`. Sin internet responde el modelo local, con un resultado parcial.

![Captura 13: Modo IA. El chat al centro con sus accesos directos y el diagrama como vista previa en vivo, de solo lectura, después de pedir un proyecto completo.](docs/documento_final/img/evidencias/modo_ia_proyecto.jpg){width=6.2in}

### 2.4.7 Prueba del backend generado contra las reglas de OMT (05/11/2026)

Se generó un backend con todos los casos de mapeo y se levantó con PostgreSQL
(`backend/scripts-prueba/generar-prueba-omt.mjs`, `docker compose up`). El
modelo de prueba tiene herencia con una clase abstracta (Persona → Cliente,
Empleado), una relación N:M (Producto–Categoría), una composición
(Pedido ◆— LíneaPedido), una agregación (Tienda ◇— Empleado), una 1:1
(PerfilCliente–Cliente) y un enum (EstadoPedido).

| Regla (OMT y UML) | Resultado en la base que crea Hibernate |
|---|---|
| Una tabla por clase | 10 tablas, sin duplicados |
| Herencia JOINED | `empleados.id` es clave foránea de `personas.id`; los ids siguen una secuencia compartida |
| N:M con tabla intermedia | `producto_categorias (producto_id, categoria_id)` con 3 filas |
| FK del lado "muchos" o de la parte | `linea_pedidos.pedido_id` y `empleados.tienda_id` |
| Composición: la parte muere con el todo | `DELETE /api/pedidos/1` → 204, y sus líneas se borran |
| Agregación: la parte sobrevive | `DELETE /api/tiendas/1` → 204, y el empleado queda sin tienda |
| Datos de prueba visibles en la API | `GET /api/clientes` devuelve los clientes con sus pedidos y el enum `PENDIENTE` |

La primera corrida encontró los defectos 13 a 16 de la tabla siguiente; esta
tabla muestra el resultado después de corregirlos.

### 2.4.8 Historial de versiones (05/11/2026)

`backend/scripts-prueba/probar-versiones.py`, contra la pila local:

| Paso | Resultado |
|---|---|
| Crear el diagrama y guardar dos veces seguidas (misma persona) | Correcto: una sola versión (v1, 4 cambios): el autoguardado no llena el historial |
| Un cambio aplicado por el Moderador IA | Correcto: versión propia (v2, «vía IA») |
| Restaurar v1 | Correcto: el diagrama vuelve a sus 3 clases y se crea **v3** ("Restauró la versión 1"); v1 y v2 siguen en el historial |
| Bitácora | Correcto: "Restauró la versión 1 del diagrama" y el efecto ("Eliminó la clase Factura") |
| Restaurar desde el panel, en el navegador | Correcto: el lienzo se recarga con el modelo restaurado; sin errores en la consola |

![Captura 14: Archivo → Historial de versiones. La versión actual, un cambio «vía IA» y el botón Restaurar en las anteriores.](docs/documento_final/img/evidencias/versiones_panel.jpg){width=5.5in}

## 2.5 Registro de defectos encontrados y corregidos

Las pruebas con dos usuarios reales encontraron defectos que las pruebas
unitarias no veían. Este registro es evidencia de un proceso de verificación
efectivo.

| # | Defecto | Causa raíz | Corrección | Commit |
|---|---|---|---|---|
| 1 | Los mensajes WebSocket fallaban al unirse a la sala | El guard JWT global también interceptaba Socket.io (sin cabeceras HTTP) | El guard solo valida HTTP; la identidad del socket se toma del *handshake* | `cfdd410` |
| 2 | La ruta `/sessions` daba 404 en producción | nginx no la enrutaba al backend | Se agregó a la regla del proxy | `803ab14` |
| 3 | Respuesta de Ollama en 36–79 s | Prompt de 1.380 tokens en CPU (~50 tok/s) | Prompt lite + caché de prefijo + precalentamiento | `679ed16`, `602a785` |
| 4 | La IA local creaba clases que nadie pidió | El ejemplo few-shot de edición se colaba en el moderador | Ejemplos propios + filtro determinista de pedidos explícitos | `679ed16` |
| 5 | Una pestaña en segundo plano dejaba de sincronizar | El flag remoto se reseteaba con `requestAnimationFrame`, que no se ejecuta en pestañas ocultas | El flag se consume en el propio efecto de difusión | `814d912` |
| 6 | Las clases perdían su posición al recargar (defecto del 1er Parcial, desde `4198c8b`) | `PositionDto` sin decoradores: el `ValidationPipe` borraba `x`/`y` | Decoradores de validación + saneamiento del modelo | `814d912` |
| 7 | Entradas falsas en la bitácora ("modificó estereotipo…") | Mongo guardaba `undefined` como `null` | `sanitizeModel` + `ignoreUndefined` | `814d912` |
| 8 | El botón del visor quedaba cortado en celulares de 375 px | La AppBar no tenía espacio | Botón flotante "Visor UML en vivo" | `e5eeae3` |
| 9 | En producción la IA decía "renombré y agregué" pero el lienzo no cambiaba | El validador no seguía un renombre dentro del mismo lote, y "sí, hazlo" no contaba como pedido explícito | El validador sigue renombres y eliminaciones; se aceptan confirmaciones; si se descarta algo, la respuesta lo aclara | `4daba22` |
| 10 | En modo «solo sugerencias», el modelo local respondía "agregué la clase…" sin haberla agregado | El modelo pequeño ignora la instrucción del prompt | El servidor reescribe la respuesta con los pasos a seguir, generados desde las operaciones | `d003cf8` |
| 11 | Con el *Runner* de Postman, 6 de 30 requests daban 404 sobre una base vacía | La colección generada hacía `GET /{id}` antes del `POST` | Cada carpeta ahora es POST → GET → GET/{id} → PUT → DELETE (30/30) | `9faa2f3` |
| 12 | Al cambiar de diagrama, el navegador seguía recibiendo los cambios del diagrama anterior | El servidor nunca sacaba al socket de la sala vieja | Al unirse a otra sala (o con `leave-diagram`) se sale de la anterior, liberando locks y presencia; nuevo *Archivo → Nuevo diagrama* | `1a2fce3` |
| 13 | El backend generado devolvía listas vacías aunque tenía datos de prueba, y la base tenía cada tabla dos veces (`persona` y `personas`) | El proyecto ejecutaba un `schema.sql` propio, con otros nombres de tabla, además de las tablas que crea Hibernate; el `data.sql` llenaba las del script | La base la crea solo el ORM (Hibernate, desde las entidades); `data.sql` se genera con las mismas tablas y claves foráneas que las entidades | `e4b9fbd` |
| 14 | Una agregación Tienda ◇— Empleado generaba "una tienda tiene un empleado" | La agregación se trataba como una asociación simple, con la FK en el todo | El todo lista sus partes y la parte guarda la FK con `ON DELETE SET NULL` (la parte sobrevive a su todo) | `e4b9fbd` |
| 15 | Borrar un cliente borraba también sus pedidos | Toda relación 1..* llevaba `cascade = ALL` y `orphanRemoval` | Solo la **composición** borra sus partes; las asociaciones conservan la integridad referencial | `e4b9fbd` |
| 16 | La herencia no tenía estrategia explícita y los datos de prueba de enums y precios eran inválidos | Sin `@Inheritance` (Hibernate usaba una sola tabla); los enums recibían `EstadoPedido_OPCION_1`; "pre**ci**o" se tomaba por un número de carnet (CI) | `@Inheritance(JOINED)`: una tabla por clase, como en OMT; literales reales del enum; la detección de CI solo con la palabra completa | `e4b9fbd` |

---

## 2.6 Trazabilidad requisito → código → prueba (insumo para V&V)

| Requisito del 2do Parcial | Implementación | Verificación |
|---|---|---|
| La IA nombra a quien responde | `moderator-prompt.ts` (regla 1) + `ensureAddressed()` | `moderator-prompt.spec.ts`; respuestas reales |
| Chat completamente público | `chat.gateway.ts` (difunde a toda la sala) | Prueba con dos usuarios |
| Mentor teórico y práctico | Prompt del moderador + operaciones + `intent.ts` | `intent.spec.ts`, `validate-operations.spec.ts` |
| El Modo IA activa una nueva vista y un nuevo enfoque | `AiModeBar.tsx`, `ChatPanel.tsx` (`aiMode`), estilos `.app--ai-mode` | Prueba en navegador a 1100 px y 375 px |
| IA multifuncional: revisiones y hacer un proyecto | `intent.ts` (`classifyRequest`), `moderator-prompt.ts`, `moderator.service.ts` (`validatorSummary`) | `intent.spec.ts`, `moderator-prompt.spec.ts`; pruebas reales (2.4.6) |
| Ejecutor **configurable** | `aiCanEditCanvas` en el diagrama + `ai:settings` + `canvas-policy.ts` | `canvas-policy.spec.ts`; prueba en ambos modos |
| Contexto grupal e individual | `moderator.service.ts` (bitácora, sala, hilo) | Respuestas "creada por Marco" / "como te comenté antes" |
| IA híbrida local + nube | `hybrid.provider.ts` | `hybrid.provider.spec.ts`; tres escenarios medidos |
| Modelo local configurado por el equipo | `ollama-modelfile.ts` + `backend/ollama/Modelfile` | `ollama-modelfile.spec.ts`, `ollama.provider.spec.ts`; `ollama run moderador-uml` |
| Autoría granular | `authorship.util.ts` | `authorship.util.spec.ts`; inspector y visor |
| Sesiones continuas | `sessions.service.ts` | E2E: pausa y reanudación con el mismo ID |
| Visor móvil en tiempo real | `flutter-template/lib/live/` | Prueba en vivo web → móvil; APK compilado |
| No romper el 1er Parcial | Rama aislada + interfaz de `DiagramsService` intacta | E2E de XMI, generador y locks |

---

## 2.7 Herramientas utilizadas y uso de asistencia de IA

- **Desarrollo:** Git y GitHub, Node.js 24, NestJS 12, React + Vite, Flutter 3.38,
  Docker Desktop, MongoDB 7, PostgreSQL 16, Ollama 0.40.
- **Modelado (herramienta CASE):** los diagramas UML del Ciclo 2 (casos de uso,
  comunicación, clases de análisis, paquetes, clases de diseño, secuencia,
  estados, actividad, componentes y despliegue) están hechos en **Enterprise
  Architect 13.5**, en el proyecto `docs/diagrams/ea/ciclo2.eap`. Primero se
  escribió un borrador textual de cada diagrama a partir del código
  (`docs/diagrams/2do_parcial/`); el script `docs/diagrams/ea/ea_builder.py` lo
  construyó en Enterprise Architect por automatización (su API COM). Las
  imágenes del documento se exportaron desde Enterprise Architect, donde cada
  diagrama se puede abrir, revisar y editar.
- **Diagramas del Ciclo 1 rehechos en Enterprise Architect (08/11/2026):** los
  28 diagramas del 1er Parcial (casos de uso, paquetes, comunicación y
  secuencia de CU1–CU12, clases de análisis y despliegue) estaban dibujados con
  Mermaid. Se pasaron a Enterprise Architect con el mismo contenido, en
  `docs/diagrams/ea/ciclo1.eap`: `convertir_ciclo1.py` traduce cada borrador a
  la notación UML (estereotipos Boundary-Control-Entity, actores, mensajes
  numerados), `ea_builder.py` los construye en EA y `ajustar_ciclo1.py`
  acomoda a mano los que el diseño automático dejaba enredados.
- **Asistente de programación:** el equipo trabajó con **Claude Code**
  (Anthropic) como asistente de programación. Por transparencia, los commits en
  que participó llevan la línea `Co-Authored-By: Claude` (82 de 89 commits). El
  equipo definió los requisitos y el plan, tomó las decisiones de diseño
  (persistencia políglota, orden del motor híbrido, alcance de cada semana),
  ejecutó las pruebas y revisó cada cambio antes de integrarlo.
- Todos los commits se hicieron desde la cuenta `luisfernandoAngulo28`.

---

## 2.8 Pendientes y limitaciones (al 03/12/2026)

| Tema | Estado |
|---|---|
| Desplegar MongoDB en el servidor y migrar los datos del 1er Parcial | Hecho el 17/10/2026. Se redesplegó en AWS el 07/11/2026 (cuenta nueva) y el 02/12/2026 (servidor nuevo, IP 3.20.199.214, certificado HTTPS renovado hasta el 03/03/2027), restaurando el respaldo del 18/10/2026: 13 diagramas, 13 usuarios y 88 mensajes |
| Notificaciones del visor móvil en un Android real | Limitación conocida: no se verificó en un teléfono; en la versión web el navegador no permitió conceder el permiso. La IA sin conexión de la app móvil sí se verificó en un teléfono real en el 1er Parcial |
| Funcionamiento sin internet | Verificado el 03/12/2026 de forma simulada: con el backend local **sin la clave de Gemini** (como si no hubiera nube), tres usuarios preguntaron a la vez y la IA local respondió a los tres (13,5 s, 20,6 s y 28,6 s). En la versión local el orden es `local-first`, así que el chat no depende de internet. No se probó apagando el WiFi; las fotos y los proyectos completos sí necesitan Gemini |
| Guardado *last-write-wins*: un guardado reemplaza el modelo completo | Limitación conocida, mitigada con bloqueos por clase y con el historial de versiones, que permite restaurar |
| Simulacro con tres usuarios a la vez | Hecho el 03/12/2026 en la versión local: tres cuentas en el mismo diagrama (la sala marcó 3 conectados) preguntaron a la IA al mismo tiempo. La IA local respondió a cada uno por su nombre, **en cola**: 13,7 s, 23,3 s y 29,6 s, con 2 cambios aplicados en el lienzo. Una explicación teórica salió incorrecta (dijo que 1..\* es "máximo uno"): el modelo local de 1,5B es fiable para editar el lienzo, menos para teoría |
| IA local con varios usuarios | Limitación conocida: Ollama atiende un pedido a la vez (`OLLAMA_NUM_PARALLEL=1` en CPU), por lo que con tres usuarios el tercero espera unos 30 s |
