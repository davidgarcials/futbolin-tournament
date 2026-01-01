# ⚽ Torneo de Futbolín - Nochevieja 2025/2026

Aplicación web en tiempo real para gestionar un torneo de futbolín durante Nochevieja. Construida con React, Vite, Tailwind CSS y Supabase.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React](https://img.shields.io/badge/React-18.2-61DAFB.svg)
![Tailwind](https://img.shields.io/badge/Tailwind-3.3-38B2AC.svg)

## 🌟 Características

- ✅ **Autenticación simple por email** - Los jugadores se identifican con su email
- 🏆 **Visualización del bracket del torneo** - Vista clara de todos los partidos organizados por rondas
- ⚡ **Actualizaciones en tiempo real** - Todos los espectadores ven los resultados instantáneamente
- 🎯 **Registro de resultados** - Los jugadores pueden anotar los goles de sus propios partidos
- 🔄 **Avance automático** - Los ganadores avanzan automáticamente al siguiente partido
- 🎉 **Celebraciones con confetti** - Animación especial cuando se registra el ganador de la final
- 🔐 **Panel de administración** - Gestión y edición de partidos con contraseña
- 🌙 **Tema oscuro festivo** - Diseño elegante y atractivo para Nochevieja

## 📋 Requisitos Previos

- Node.js 18+ (o Bun/Deno)
- Una cuenta en [Supabase](https://supabase.com)
- Git

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone <tu-repositorio>
cd FutbolinTournament
```

### 2. Instalar dependencias

```bash
npm install
# o
yarn install
# o
pnpm install
```

### 3. Configurar Supabase

#### a) Crear proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) y crea una cuenta
2. Crea un nuevo proyecto
3. Anota la URL y la API Key (anon/public)

#### b) Crear las tablas (ejecutar UNA VEZ)

Primero debes crear las tablas en Supabase. Tienes dos opciones:

**Opción 1 - SQL Editor (Manual):**

1. En tu proyecto de Supabase, ve a **SQL Editor**
2. Copia el contenido del archivo [`database/init-tournament.sql`](database/init-tournament.sql)
3. Pega SOLO la sección de creación de tablas (líneas 12-30) y ejecuta
4. Verifica que se crearon las tablas `equipos` y `partidos`

**Opción 2 - Crear desde el script:**
Las tablas se crearán automáticamente la primera vez que ejecutes el script de inicialización (paso 5).

#### c) Habilitar Realtime

1. En Supabase, ve a **Database** → **Replication**
2. Habilita realtime para las tablas:
   - ✅ `equipos`
   - ✅ `partidos`

### 4. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```bash
cp .env.example .env
```

Edita el archivo `.env` con tus credenciales de Supabase:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-aqui
VITE_ADMIN_PASSWORD=tu-password-admin
```

### 5. Inicializar la base de datos con datos de ejemplo

Ejecuta el script de inicialización que creará automáticamente los equipos y partidos:

```bash
npm run init-db
```

Este script:

- ✅ Verifica la conexión con Supabase
- ✅ Limpia datos existentes (si los hay)
- ✅ Crea 8 equipos de ejemplo
- ✅ Configura la estructura del torneo (Cuartos → Semifinales → Final)
- ✅ Muestra un resumen de la estructura creada

**Nota:** Puedes ejecutar este script cada vez que quieras resetear el torneo a su estado inicial.

### 6. Iniciar el servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

**Emails de prueba para login:**

- `dani@test.com`, `carlos@test.com`
- `marta@test.com`, `elena@test.com`
- `javi@test.com`, `laura@test.com`
- (y más, ver output del script init-db)

## 📁 Estructura del Proyecto

```
FutbolinTournament/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   └── LoginScreen.jsx          # Pantalla de login
│   │   ├── bracket/
│   │   │   ├── TournamentBracket.jsx    # Vista principal del torneo
│   │   │   └── MatchCard.jsx            # Tarjeta de partido individual
│   │   ├── modals/
│   │   │   └── ScoreModal.jsx           # Modal para anotar resultados
│   │   ├── admin/
│   │   │   └── AdminPanel.jsx           # Panel de administración
│   │   └── ui/
│   │       ├── Loading.jsx              # Componente de carga
│   │       └── ErrorMessage.jsx         # Mensajes de error
│   ├── context/
│   │   └── AuthContext.jsx              # Contexto de autenticación
│   ├── hooks/
│   │   └── useMatches.js                # Hook para gestión de partidos
│   ├── services/
│   │   ├── supabase.js                  # Cliente de Supabase
│   │   ├── teamService.js               # Servicio de equipos
│   │   └── matchService.js              # Servicio de partidos
│   ├── utils/
│   │   └── confetti.js                  # Utilidades de confetti
│   ├── pages/
│   │   └── AdminPage.jsx                # Página de administración
│   ├── App.jsx                          # Componente principal
│   ├── main.jsx                         # Punto de entrada
│   └── index.css                        # Estilos globales
├── plans/
│   ├── tournament-app-architecture.md   # Documentación de arquitectura
│   └── database-setup.md                # Script SQL e instrucciones
└── package.json
```

## 🎮 Uso

### Para Jugadores

1. **Login**: Ingresa tu email registrado en la base de datos

   - Si tu email está en un equipo, entrarás como **Jugador**
   - Si no, entrarás como **Espectador**

2. **Ver el bracket**: Todos los partidos están organizados por rondas

3. **Anotar resultados**:

   - Click en tu partido (aparecerá destacado)
   - Ingresa los goles de cada equipo
   - El sistema no permite empates
   - Guarda y el ganador avanza automáticamente

4. **Celebración**: Cuando se anota el ganador de la final, hay una celebración especial con confetti 🎉

### Para Espectadores

- Simplemente ingresa cualquier email no registrado
- Podrás ver el torneo actualizado en tiempo real
- No podrás editar resultados

### Para Administradores

1. Navega a `/admin`
2. Ingresa la contraseña configurada en `.env`
3. Podrás:
   - Ver todos los partidos en una tabla
   - Editar cualquier resultado
   - Resetear partidos completados
   - Ver quién anotó cada resultado

## 🗄️ Base de Datos

### Tabla `equipos`

```sql
- id: SERIAL PRIMARY KEY
- nombre_equipo: TEXT
- jugador1_nombre: TEXT
- jugador1_email: TEXT UNIQUE
- jugador2_nombre: TEXT
- jugador2_email: TEXT UNIQUE
- created_at: TIMESTAMPTZ
```

### Tabla `partidos`

```sql
- id: SERIAL PRIMARY KEY
- ronda: INTEGER (1=Cuartos, 2=Semifinales, 3=Final)
- posicion_bracket: INTEGER
- equipo_local_id: INTEGER (FK)
- equipo_visitante_id: INTEGER (FK)
- goles_local: INTEGER
- goles_visitante: INTEGER
- ganador_id: INTEGER (FK)
- siguiente_partido_id: INTEGER (FK) - Partido al que avanza el ganador
- actualizado_por_email: TEXT
- updated_at: TIMESTAMPTZ
```

## 🎨 Personalización

### Colores del Tema

Edita [`tailwind.config.js`](tailwind.config.js:8) para cambiar los colores:

```javascript
colors: {
  'dark-bg': '#0a0e1a',
  'dark-card': '#1a1f35',
  'accent-gold': '#ffd700',
  'accent-blue': '#00bfff',
  'accent-purple': '#9333ea',
}
```

### Estructura del Torneo

El torneo es flexible y se adapta automáticamente al número de equipos en la base de datos. Ejemplos:

- **4 equipos**: Semifinales → Final
- **8 equipos**: Cuartos → Semifinales → Final
- **16 equipos**: Octavos → Cuartos → Semifinales → Final

## 🔧 Scripts Disponibles

```bash
# Inicializar la base de datos con datos de ejemplo
npm run init-db

# Desarrollo
npm run dev

# Compilar para producción
npm run build

# Vista previa de la build de producción
npm run preview
```

### Script `init-db`

El script [`scripts/init-db.js`](scripts/init-db.js) es una herramienta Node.js que:

1. **Lee las credenciales** del archivo `.env`
2. **Se conecta a Supabase** automáticamente
3. **Limpia datos existentes** (equipos y partidos previos)
4. **Inserta 8 equipos** de ejemplo con emails de prueba
5. **Crea la estructura del torneo**:
   - 4 Cuartos de final (con equipos asignados)
   - 2 Semifinales (vacías, se llenan cuando avanzan ganadores)
   - 1 Final (vacía)
6. **Muestra un resumen** de la estructura creada

**Cuándo usarlo:**

- Primera vez que configuras el proyecto
- Quieres resetear el torneo a su estado inicial
- Estás probando la aplicación con datos frescos

**Ejemplo de salida:**

```
🎉 INICIALIZADOR DEL TORNEO DE FUTBOLÍN 🎉
==========================================

🔌 Verificando conexión con Supabase...
✅ Conexión exitosa con Supabase

🧹 Limpiando datos existentes...
  ✓ Partidos eliminados
  ✓ Equipos eliminados

⚽ Insertando equipos...
  ✓ 8 equipos insertados correctamente

🏆 Creando estructura del torneo...
  ✓ Final creada
  ✓ Semifinales creadas
  ✓ Cuartos de final creados con equipos asignados

📊 Verificando datos insertados...
  ✓ Equipos en la base de datos: 8
  ✓ Partidos en la base de datos: 7

🗓️  Estructura del torneo:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CUARTOS DE FINAL:
  Los Galácticos vs Dinamita FC
  Rayos Unidos vs Trueno Verde
  Furia Roja vs Águilas Doradas
  Leones FC vs Tigres Azules

SEMIFINALES:
  TBD vs TBD
  TBD vs TBD

FINAL:
  TBD vs TBD

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ ¡Inicialización completada con éxito!

🚀 Ahora puedes ejecutar: npm run dev
📧 Emails de prueba: dani@test.com, marta@test.com, etc.
🔐 Panel admin: http://localhost:3000/admin
```

## 🌐 Despliegue

### Opción 1: Vercel (Recomendado)

1. Instala Vercel CLI:

```bash
npm i -g vercel
```

2. Despliega:

```bash
vercel
```

3. Configura las variables de entorno en el dashboard de Vercel

### Opción 2: Netlify

1. Conecta el repositorio en [netlify.com](https://netlify.com)
2. Configura las variables de entorno
3. Despliega automáticamente en cada push

### Variables de Entorno en Producción

No olvides configurar en tu plataforma de hosting:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_ADMIN_PASSWORD`

## 🐛 Solución de Problemas

### "No se actualizan los partidos en tiempo real"

1. Verifica que habilitaste Realtime en Supabase para las tablas
2. Revisa la consola del navegador por errores
3. Asegúrate de tener la versión correcta de `@supabase/supabase-js`

### "Error de autenticación en Supabase"

1. Verifica que copiaste correctamente la URL y la API Key
2. Asegúrate de usar la **anon/public key**, no la service key
3. Revisa que el archivo `.env` esté en la raíz del proyecto

### "No aparecen los equipos"

1. Verifica que ejecutaste el script SQL completo
2. Comprueba en Supabase → Table Editor que las tablas tienen datos
3. Revisa los emails en la base de datos (deben ser exactos)

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 🎉 Créditos

Desarrollado para el torneo de futbolín de Nochevieja 2025/2026.

Stack:

- [React](https://react.dev/) - Framework de UI
- [Vite](https://vitejs.dev/) - Build tool
- [Tailwind CSS](https://tailwindcss.com/) - Estilos
- [Supabase](https://supabase.com/) - Backend y base de datos
- [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti) - Celebraciones

---

**¡Feliz Año Nuevo! 🎊⚽🎉**
