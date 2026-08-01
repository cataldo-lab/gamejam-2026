# Piggy Pet

Un simulador de mascota virtual estilo **Tamagotchi** con estética **pixel-art**, hecho con **JavaScript Vanilla** puro (sin frameworks, sin build steps, sin dependencias externas). Listo para GitHub Pages.

---

## Captura

```
  🐷 PIGGY PET
  ┌─────────────────────────┐
  │    🌤️ cielo azul       │
  │                         │
  │      [cerdo pixel]      │
  │                         │
  │    😊 ¡Estoy feliz!     │
  └─────────────────────────┘

  🍔 Hambre       ████████░░ 80/100
  💛 Felicidad    ███████░░░ 70/100
  ⚡ Energía       █████████░ 90/100
  ❤️ Salud        ██████████ 100/100

  [🍔 Comer]    [🎮 Jugar]
  [💊 Curar]

  > [14:30] Le diste de comer 🐽
  > [14:31] El cerdito hizo oink! 🐷

  ↻ Reiniciar                 Edad: 0d
```

---

## Características

| Feature | Estado |
|---|---|
| Stats: Hambre, Felicidad, Energía, Salud | ✅ |
| 3 acciones: Comer, Jugar, Curar | ✅ |
| Auto-guardado en `localStorage` | ✅ |
| Decay temporal offline (max 600 ticks) | ✅ |
| Eventos aleatorios en el log | ✅ |
| Mensajes de advertencia por stat crítica | ✅ |
| Sprite pixel-art en Canvas con overlays de mood | ✅ |
| CSS puro (sin Tailwind, sin dependencias) | ✅ |
| Programación orientada a objetos (ES6 classes) | ✅ |
| Tests automatizados (Vitest) | ✅ |
| Listo para GitHub Pages | ✅ |

---

## Stats

| Stat | Icono | Decremento/tick | Crítica cuando | Efecto |
|------|-------|-----------------|----------------|--------|
| Hambre | 🍔 | -0.4 | ≥ 90 (hambriento) | Daña salud |
| Felicidad | 💛 | -0.3 | ≤ 10 | Cervezo triste |
| Energía | ⚡ | -0.2 | ≤ 10 | Cervezo cansado |
| Salud | ❤️ | -0.1 | ≤ 25 | Cervezo enfermo → muere si llega a 0 |

> Se eliminó **Higiene** y **Dormir** por simplificación del diseño.

---

## Acciones

| Acción | Tecla | Efecto | Cooldown |
|--------|-------|--------|----------|
| 🍔 Comer | `1` | Hambre +30, Felicidad +5, Salud +2 | 3s |
| 🎮 Jugar | `2` | Felicidad +25, Energía -10, Hambre -5 | 3s |
| 💊 Curar | `3` | Salud +40, Felicidad +10 | 3s |

---

## Mood

El mood del cerdito se calcula con la fórmula:

```
avg = (felicidad + salud + (100 - hambre)) / 3
```

| Mood | Condición | Sprite |
|------|-----------|--------|
| 😊 happy | avg > 75 | Rosa brillante + corazoncito ♥ |
| 😐 neutral | avg 45-75 | Rosa normal |
| 😢 sad | avg 20-45 | Rosa apagado |
| 😠 angry | avg < 20 | Rosa muy apagado |
| 🤒 sick | salud ≤ 30 | Rosa enfermo + cruces verdes |

---

## Estructura del proyecto

```
.
├── index.html                          # HTML semántico, sin dependencias
├── package.json                        # Solo vitest y happy-dom como devDeps
├── vitest.config.js                    # Config de tests
├── .gitignore                          # node_modules/, coverage/
├── README.md
├── src/
│   ├── css/
│   │   └── styles.css                  # CSS puro, variables CSS, pixel-art
│   └── js/
│       ├── main.js                     # Entry point: bootstrap del juego
│       └── modules/
│           ├── game-config.js          # Constantes: stats, decay, acciones, buttons
│           ├── pig-state.js            # Estado mutable del cerdo
│           ├── stats.js                # Lógica de stats (clamp, decay, mood)
│           ├── actions.js              # Servicio de acciones + cooldowns
│           ├── storage.js              # Persistencia localStorage
│           ├── sprite.js               # PigSprite: render pixel-art en canvas
│           ├── ui.js                   # PigUI: render de DOM
│           └── pig-game.js             # PigGame: orquestador del loop
└── tests/
    ├── game-config.test.js             # Tests de constantes congeladas
    ├── pig-stats.test.js               # Tests de decay, clamp, mood, death
    ├── actions.test.js                 # Tests de cooldowns y validación
    ├── pig-state.test.js               # Tests de serialize, log
    └── pig-game.test.js                # Tests de wiring e instanciación
```

---

## Arquitectura (OOP)

Toda la lógica está encapsulada en **clases ES6** con una única responsabilidad:

| Clase | Responsabilidad | Depende de |
|-------|-----------------|------------|
| `GameConfig` | Constantes congeladas (`Object.freeze` profundo) | Nada |
| `PigStats` | Manejo de stats: get/set/clamp/decay/mood | `GameConfig` |
| `PigState` | Estado mutable: nombre, nacimiento, stats, cooldown, log | `PigStats` |
| `ActionService` | Validar + ejecutar acciones con cooldowns | `PigState`, `GameConfig` |
| `StorageService` | Serializar/leer/clear en `localStorage` | `GameConfig`, `PigState` |
| `PigSprite` | Dibujar cerdo pixel-art en canvas | Nada |
| `PigUI` | Renderizar DOM: stats, acciones, log, header | `GameConfig`, `PigState`, `ActionService` |
| `PigGame` | Orquestar: tick loop, input, eventos, guardado | Todos |

**Flujo de inicialización:**
```
PigGame.create(doc, localStorage)
  → StorageService.load() o PigState.createDefault()
  → PigGame._applyOfflineDecay(state)
  → new PigUI({ state, actionService, onReset, doc })
  → new ActionService(state)
  → new PigSprite(canvas)
  → new PigGame({ ... })
  → game.start()
```

**Flujo del tick (cada 1s):**
```
tick()
  → state.stats.applyDecay(1)
  → _checkDeath()       → ¿salud ≤ 0? → stop, gameOver
  → _emitWarnings()     → 30% chance de emitir warnings de stats críticas
  → _emitRandomEvent()  → 8% chance de evento aleatorio divertido
  → storage.save(state)
  → ui.update()
  → sprite.update(mood)
```

---

## Desarrollo

### Requisitos

- **Node.js** ≥ 18 (para Vitest)
- **Python 3** (para servir localmente)

### Instalar

```bash
npm install
```

### Ejecutar localmente

```bash
npm run dev
# → http://localhost:8080
```

O directamente:

```bash
python3 -m http.server 8080
```

> **Importante:** Los ES Modules con `import` relativo NO funcionan por `file://`. Necesitas un servidor HTTP.

### Ejecutar tests

```bash
npm test          # modo watch
npm run test:run  # una vez
```

**39 tests** cubriendo:
- `GameConfig`: constantes congeladas, estructura de datos
- `PigStats`: clamp, decay, mood, isCritical, isDead, criticalKeys
- `ActionService`: canPerform, perform, cooldowns con fake timers
- `PigState`: constructor, serialize round-trip, pushLog
- `PigGame`: wiring de dependencias, start/stop, idempotencia

### Deploy en GitHub Pages

1. Push a GitHub
2. Settings → Pages → Branch: `main`, carpeta: `/` (root)
3. Esperar 1-2 minutos
4. Listo: `https://tu-usuario.github.io/tu-repo/`

---

## Decisiones técnicas

| Decisión | Razón |
|----------|-------|
| Sin Tailwind | Eliminación de CDN de 100-300ms + CSS puro con variables para theming |
| Sin Google Fonts | Fuente del sistema (ui-monospace) para carga instantánea |
| ES Modules nativos | Zero build step, deploy directo a GitHub Pages |
| OOP con clases ES6 | Encapsulación real, responsabilidad única, testeable |
| Canvas para el sprite | Control total de píxeles, overlays dinámicos por mood |
| `Object.freeze` profundo | Inmutabilidad de constantes para prevenir bugs |
| Vitest + happy-dom | Tests rápidos con soporte DOM para testear `PigGame.create()` |
| `localStorage` vía clase | Abstracción que permite mockear en tests |
| `doc` inyectado en `PigUI` | Permite testear sin `document` global |

---

## Pendiente / Ideas

- [ ] Sprites diferenciados por mood (feliz, triste, enfermo)
- [ ] Cooldown visual en botones (barra de progreso)
- [ ] Mini-juegos (catch de bellotas, etc.)
- [ ] Tienda con monedas
- [ ] Evolución del cerdo por edad
- [ ] Ciclo día/noche con fondo diferente
- [ ] Sonidos 8-bit
- [ ] Notificaciones del navegador
- [ ] Migración de versiones de save (`saveVersion` en `PigState`)
- [ ] Cobertura de tests (`npm run test:coverage`)
