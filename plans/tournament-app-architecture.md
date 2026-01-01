# Arquitectura de la Web App - Torneo de Futbolín Nochevieja

## 📋 Resumen del Proyecto

Aplicación web React para gestionar un torneo de futbolín en tiempo real durante Nochevieja, permitiendo a los participantes registrar resultados y a los espectadores seguir el progreso del torneo en vivo.

## 🏗️ Stack Tecnológico

- **Frontend**: React 18+ con Vite
- **Styling**: Tailwind CSS (tema oscuro festivo)
- **Base de datos**: Supabase (PostgreSQL)
- **Tiempo Real**: Supabase Realtime
- **Bracket**: react-tournament-bracket
- **Celebración**: canvas-confetti
- **Estado**: React Context API + localStorage

## 📊 Estructura de Base de Datos

### Tabla `equipos`

```sql
CREATE TABLE equipos (
  id SERIAL PRIMARY KEY,
  nombre_equipo TEXT NOT NULL,
  jugador1_nombre TEXT,
  jugador1_email TEXT UNIQUE NOT NULL,
  jugador2_nombre TEXT,
  jugador2_email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Tabla `partidos`

```sql
CREATE TABLE partidos (
  id SERIAL PRIMARY KEY,
  ronda INTEGER NOT NULL,
  posicion_bracket INTEGER,
  equipo_local_id INTEGER REFERENCES equipos(id),
  equipo_visitante_id INTEGER REFERENCES equipos(id),
  goles_local INTEGER DEFAULT NULL,
  goles_visitante INTEGER DEFAULT NULL,
  ganador_id INTEGER REFERENCES equipos(id),
  siguiente_partido_id INTEGER REFERENCES partidos(id),
  actualizado_por_email TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Índices

```sql
CREATE INDEX idx_jugador1_email ON equipos(jugador1_email);
CREATE INDEX idx_jugador2_email ON equipos(jugador2_email);
```

## 🗂️ Estructura de Carpetas

```
FutbolinTournament/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   └── LoginScreen.jsx
│   │   ├── bracket/
│   │   │   ├── TournamentBracket.jsx
│   │   │   └── MatchCard.jsx
│   │   ├── modals/
│   │   │   └── ScoreModal.jsx
│   │   ├── admin/
│   │   │   ├── AdminPanel.jsx
│   │   │   └── MatchEditor.jsx
│   │   └── ui/
│   │       ├── Loading.jsx
│   │       └── ErrorMessage.jsx
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useMatches.js
│   │   └── useRealtime.js
│   ├── services/
│   │   ├── supabase.js
│   │   ├── matchService.js
│   │   └── teamService.js
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── utils/
│   │   ├── bracketFormatter.js
│   │   └── confetti.js
│   ├── App.jsx
│   └── main.jsx
├── public/
├── .env.example
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🔐 Sistema de Autenticación

### Flujo de Login

```mermaid
graph TD
    A[Usuario ingresa email] --> B{Email existe en equipos?}
    B -->|Sí| C[Login como jugador]
    B -->|No| D[Login como espectador]
    C --> E[Guardar equipo en localStorage]
    D --> F[Guardar rol espectador en localStorage]
    E --> G[Redireccionar a Bracket]
    F --> G
```

### Implementación

- No usa autenticación de Supabase (demasiado complejo)
- Busca email en campos [`jugador1_email`](equipos.jugador1_email) o [`jugador2_email`](equipos.jugador2_email)
- Si coincide, obtiene el equipo completo y lo guarda en estado global
- Si no coincide, permite entrar como "Espectador" (sin permisos de edición)

## 🏆 Visualización del Bracket

### Obtención de Datos

```sql
SELECT
  p.*,
  el.nombre_equipo as equipo_local_nombre,
  ev.nombre_equipo as equipo_visitante_nombre,
  g.nombre_equipo as ganador_nombre
FROM partidos p
LEFT JOIN equipos el ON p.equipo_local_id = el.id
LEFT JOIN equipos ev ON p.equipo_visitante_id = ev.id
LEFT JOIN equipos g ON p.ganador_id = g.id
ORDER BY p.ronda, p.posicion_bracket;
```

### Transformación de Datos

El servicio [`bracketFormatter.js`](src/utils/bracketFormatter.js) convertirá los datos de Supabase al formato requerido por react-tournament-bracket:

```javascript
{
  rounds: [
    {
      title: "Cuartos de Final",
      seeds: [
        {
          id: 1,
          teams: [
            { name: "Equipo A", score: 3 },
            { name: "Equipo B", score: 1 },
          ],
        },
      ],
    },
  ];
}
```

## ⚡ Funcionalidad en Tiempo Real

### Configuración de Supabase Realtime

```javascript
const channel = supabase
  .channel("partidos-updates")
  .on(
    "postgres_changes",
    {
      event: "*",
      schema: "public",
      table: "partidos",
    },
    (payload) => {
      // Actualizar estado local del bracket
    }
  )
  .subscribe();
```

### Flujo de Actualización

```mermaid
graph LR
    A[Usuario anota resultado] --> B[UPDATE en Supabase]
    B --> C[Trigger Realtime]
    C --> D[Todas las pantallas reciben evento]
    D --> E[Re-fetch datos del bracket]
    E --> F[UI se actualiza automáticamente]
```

## ✏️ Edición de Resultados

### Reglas de Negocio

Un partido es editable si:

1. El usuario está logueado como jugador (no espectador)
2. Su equipo participa en ese partido ([`equipo_local_id`](partidos.equipo_local_id) o [`equipo_visitante_id`](partidos.equipo_visitante_id))
3. El resultado está vacío ([`goles_local`](partidos.goles_local) y [`goles_visitante`](partidos.goles_visitante) son NULL)

### Flujo de Anotación de Resultados

```mermaid
graph TD
    A[Click en partido] --> B{Es editable?}
    B -->|No| C[Mostrar solo info]
    B -->|Sí| D[Abrir modal]
    D --> E[Usuario ingresa goles]
    E --> F[Validar empate no permitido]
    F --> G[Determinar ganador]
    G --> H[UPDATE partido actual]
    H --> I{Tiene siguiente_partido_id?}
    I -->|Sí| J[UPDATE siguiente partido]
    I -->|No| K{Es la final?}
    J --> L[Colocar ganador en hueco libre]
    K -->|Sí| M[Lanzar confetti]
    L --> N[Actualizar updated_at y actualizado_por_email]
    M --> N
    N --> O[Fin]
```

### Lógica de Avance

```javascript
async function updateMatchResult(
  matchId,
  golesLocal,
  golesVisitante,
  userEmail
) {
  const ganadorId =
    golesLocal > golesVisitante ? equipoLocalId : equipoVisitanteId;

  // 1. Actualizar partido actual
  await supabase
    .from("partidos")
    .update({
      goles_local: golesLocal,
      goles_visitante: golesVisitante,
      ganador_id: ganadorId,
      actualizado_por_email: userEmail,
      updated_at: new Date(),
    })
    .eq("id", matchId);

  // 2. Obtener siguiente partido
  const { data: match } = await supabase
    .from("partidos")
    .select("siguiente_partido_id")
    .eq("id", matchId)
    .single();

  if (match?.siguiente_partido_id) {
    // 3. Actualizar siguiente partido
    const { data: nextMatch } = await supabase
      .from("partidos")
      .select("equipo_local_id, equipo_visitante_id")
      .eq("id", match.siguiente_partido_id)
      .single();

    // Colocar ganador en el hueco que esté libre
    const updateData =
      nextMatch.equipo_local_id === null
        ? { equipo_local_id: ganadorId }
        : { equipo_visitante_id: ganadorId };

    await supabase
      .from("partidos")
      .update(updateData)
      .eq("id", match.siguiente_partido_id);
  }
}
```

## 🔧 Panel de Administración

### Ruta Protegida

- URL: [`/admin`](/admin)
- Protección: Contraseña en texto plano (variable de entorno `VITE_ADMIN_PASSWORD`)
- Almacenar autenticación admin en sessionStorage

### Funcionalidades Admin

1. **Lista de todos los partidos** con filtros por ronda
2. **Editar cualquier resultado** (incluso partidos completados)
3. **Resetear resultados** (poner NULL en goles y ganador)
4. **Ver quién anotó cada resultado** ([`actualizado_por_email`](partidos.actualizado_por_email))

## 🎨 Diseño UI/UX

### Tema Oscuro Festivo

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        "dark-bg": "#0a0e1a",
        "dark-card": "#1a1f35",
        "accent-gold": "#ffd700",
        "accent-blue": "#00bfff",
      },
    },
  },
};
```

### Elementos Visuales

- Fondo degradado oscuro con tonos azul/púrpura
- Cards de partidos con bordes luminosos
- Animaciones suaves en hover
- Confetti dorado cuando se registra el ganador de la final

### Celebración Final

```javascript
import confetti from "canvas-confetti";

function celebrateWinner() {
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ["#ffd700", "#00bfff", "#ffffff"],
  });
}
```

## 📱 Responsividad

- Desktop: Bracket horizontal completo
- Tablet: Bracket con scroll horizontal
- Mobile: Bracket vertical o lista de partidos por ronda

## 🔄 Gestión de Estado

### AuthContext

```javascript
{
  user: {
    type: 'player' | 'spectator',
    email: string,
    team: {
      id: number,
      nombre_equipo: string,
      jugador1_email: string,
      jugador2_email: string
    }
  },
  login: (email) => Promise<void>,
  logout: () => void,
  isPlayer: boolean
}
```

### Persistencia

- Usuario logueado: localStorage con key `tournament_user`
- Admin autenticado: sessionStorage con key `admin_auth`

## 🚀 Variables de Entorno

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key
VITE_ADMIN_PASSWORD=tu-password-admin
```

## 📦 Dependencias Principales

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "react-tournament-bracket": "^0.9.0",
    "@supabase/supabase-js": "^2.39.0",
    "canvas-confetti": "^1.9.2"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "tailwindcss": "^3.3.6",
    "vite": "^5.0.8"
  }
}
```

## 🔍 Consideraciones Técnicas

### Manejo de Errores

- Toast notifications para errores de red
- Validaciones en el modal de resultados
- Retry automático en suscripciones de Realtime

### Optimizaciones

- Memoización de componentes del bracket con React.memo
- Debounce en búsquedas/filtros del admin
- Lazy loading de componentes con React.lazy

### Seguridad

- Row Level Security (RLS) en Supabase para proteger datos
- Validación de inputs en cliente y servidor
- Sanitización de datos antes de mostrar

## 🎯 Casos de Uso Principales

1. **Jugador anota su resultado**: Login → Ver bracket → Click en su partido → Ingresar goles → Guardar → Ver actualización en tiempo real
2. **Espectador sigue el torneo**: Entrar como espectador → Ver bracket actualizado automáticamente
3. **Admin corrige un error**: Login admin → Ver lista de partidos → Editar resultado → Guardar

## 📝 Notas de Implementación

- La aplicación NO crea la estructura inicial de partidos (se asume que ya existe en Supabase)
- Considerar agregar un script SQL de ejemplo para inicializar un torneo de 8 equipos
- El sistema no maneja empates (debe haber siempre un ganador)
- La ronda final se detecta por no tener [`siguiente_partido_id`](partidos.siguiente_partido_id)
