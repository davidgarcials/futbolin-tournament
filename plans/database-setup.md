# Script SQL de Inicialización del Torneo

## Archivo SQL

He preparado un script SQL completo para inicializar la estructura del torneo. Como estoy en modo Architect solo puedo crear archivos Markdown, este archivo deberá crearse manualmente o en modo Code.

**Nombre del archivo:** `tournament-initialization.sql`

**Ubicación sugerida:** Raíz del proyecto o carpeta `/database`

---

## Contenido del Script SQL

```sql
-- ============================================================================
-- SCRIPT DE INICIALIZACIÓN DEL TORNEO DE FUTBOLÍN
-- ============================================================================
-- Este script crea un torneo de ejemplo con 8 equipos
-- Estructura: Cuartos de Final → Semifinales → Final
-- ============================================================================

-- ============================================================================
-- 1. CREAR TABLAS (si no existen)
-- ============================================================================

CREATE TABLE IF NOT EXISTS equipos (
  id SERIAL PRIMARY KEY,
  nombre_equipo TEXT NOT NULL,
  jugador1_nombre TEXT,
  jugador1_email TEXT UNIQUE NOT NULL,
  jugador2_nombre TEXT,
  jugador2_email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS partidos (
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

-- Índices para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_jugador1_email ON equipos(jugador1_email);
CREATE INDEX IF NOT EXISTS idx_jugador2_email ON equipos(jugador2_email);

-- ============================================================================
-- 2. INSERTAR EQUIPOS DE EJEMPLO (8 equipos)
-- ============================================================================

INSERT INTO equipos (nombre_equipo, jugador1_nombre, jugador1_email, jugador2_nombre, jugador2_email)
VALUES
  ('Los Galácticos', 'Dani', 'dani@test.com', 'Carlos', 'carlos@test.com'),
  ('Dinamita FC', 'Marta', 'marta@test.com', 'Elena', 'elena@test.com'),
  ('Rayos Unidos', 'Javi', 'javi@test.com', 'Laura', 'laura@test.com'),
  ('Trueno Verde', 'Pablo', 'pablo@test.com', 'Sara', 'sara@test.com'),
  ('Furia Roja', 'Miguel', 'miguel@test.com', 'Ana', 'ana@test.com'),
  ('Águilas Doradas', 'Luis', 'luis@test.com', 'Beatriz', 'beatriz@test.com'),
  ('Leones FC', 'David', 'david@test.com', 'Clara', 'clara@test.com'),
  ('Tigres Azules', 'Sergio', 'sergio@test.com', 'Lucía', 'lucia@test.com')
ON CONFLICT (jugador1_email) DO NOTHING;

-- ============================================================================
-- 3. CREAR ESTRUCTURA DEL TORNEO - ENFOQUE MANUAL
-- ============================================================================
-- Ronda 1 = Cuartos de Final (4 partidos)
-- Ronda 2 = Semifinales (2 partidos)
-- Ronda 3 = Final (1 partido)
-- ============================================================================

-- PASO 1: Crear la FINAL (ID 1)
INSERT INTO partidos (ronda, posicion_bracket) VALUES (3, 1);

-- PASO 2: Crear SEMIFINALES que apuntan a la final (IDs 2 y 3)
INSERT INTO partidos (ronda, posicion_bracket, siguiente_partido_id)
VALUES
  (2, 1, 1),  -- Semifinal 1 → va a partido 1 (final)
  (2, 2, 1);  -- Semifinal 2 → va a partido 1 (final)

-- PASO 3: Crear CUARTOS DE FINAL con equipos asignados (IDs 4-7)
-- Asumiendo que los equipos tienen IDs 1-8 secuenciales
INSERT INTO partidos (ronda, posicion_bracket, equipo_local_id, equipo_visitante_id, siguiente_partido_id)
VALUES
  (1, 1, 1, 2, 2),  -- Cuarto 1: Galácticos vs Dinamita → Semifinal 1
  (1, 2, 3, 4, 2),  -- Cuarto 2: Rayos vs Trueno → Semifinal 1
  (1, 3, 5, 6, 3),  -- Cuarto 3: Furia vs Águilas → Semifinal 2
  (1, 4, 7, 8, 3);  -- Cuarto 4: Leones vs Tigres → Semifinal 2

-- ============================================================================
-- 4. VERIFICACIÓN
-- ============================================================================

SELECT
  p.id,
  p.ronda,
  p.posicion_bracket,
  el.nombre_equipo as equipo_local,
  ev.nombre_equipo as equipo_visitante,
  p.goles_local,
  p.goles_visitante,
  g.nombre_equipo as ganador,
  p.siguiente_partido_id,
  p.actualizado_por_email
FROM partidos p
LEFT JOIN equipos el ON p.equipo_local_id = el.id
LEFT JOIN equipos ev ON p.equipo_visitante_id = ev.id
LEFT JOIN equipos g ON p.ganador_id = g.id
ORDER BY p.ronda, p.posicion_bracket;

-- ============================================================================
-- 5. HABILITAR REALTIME EN SUPABASE
-- ============================================================================
-- Ejecutar en Supabase Dashboard → Database → Replication:
-- O ejecutar este SQL:

ALTER PUBLICATION supabase_realtime ADD TABLE partidos;
ALTER PUBLICATION supabase_realtime ADD TABLE equipos;

-- ============================================================================
-- 6. CONFIGURAR ROW LEVEL SECURITY (Recomendado)
-- ============================================================================

-- Habilitar RLS
ALTER TABLE equipos ENABLE ROW LEVEL SECURITY;
ALTER TABLE partidos ENABLE ROW LEVEL SECURITY;

-- Política: Todos pueden leer
CREATE POLICY "Permitir lectura a todos" ON equipos FOR SELECT USING (true);
CREATE POLICY "Permitir lectura a todos" ON partidos FOR SELECT USING (true);

-- Política: Todos pueden actualizar partidos (validación en cliente)
CREATE POLICY "Permitir actualización de partidos" ON partidos FOR UPDATE USING (true);

-- ============================================================================
-- 7. FUNCIONES HELPER
-- ============================================================================

-- Función para resetear un partido (útil para el panel admin)
CREATE OR REPLACE FUNCTION resetear_partido(partido_id INTEGER)
RETURNS void AS $$
BEGIN
  UPDATE partidos
  SET
    goles_local = NULL,
    goles_visitante = NULL,
    ganador_id = NULL,
    actualizado_por_email = NULL,
    updated_at = NOW()
  WHERE id = partido_id;
END;
$$ LANGUAGE plpgsql;

-- Función para obtener el bracket completo con nombres
CREATE OR REPLACE FUNCTION obtener_bracket_completo()
RETURNS TABLE (
  partido_id INTEGER,
  ronda INTEGER,
  posicion_bracket INTEGER,
  equipo_local_id INTEGER,
  equipo_local_nombre TEXT,
  equipo_visitante_id INTEGER,
  equipo_visitante_nombre TEXT,
  goles_local INTEGER,
  goles_visitante INTEGER,
  ganador_id INTEGER,
  ganador_nombre TEXT,
  siguiente_partido_id INTEGER,
  actualizado_por_email TEXT,
  updated_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id as partido_id,
    p.ronda,
    p.posicion_bracket,
    p.equipo_local_id,
    el.nombre_equipo as equipo_local_nombre,
    p.equipo_visitante_id,
    ev.nombre_equipo as equipo_visitante_nombre,
    p.goles_local,
    p.goles_visitante,
    p.ganador_id,
    g.nombre_equipo as ganador_nombre,
    p.siguiente_partido_id,
    p.actualizado_por_email,
    p.updated_at
  FROM partidos p
  LEFT JOIN equipos el ON p.equipo_local_id = el.id
  LEFT JOIN equipos ev ON p.equipo_visitante_id = ev.id
  LEFT JOIN equipos g ON p.ganador_id = g.id
  ORDER BY p.ronda, p.posicion_bracket;
END;
$$ LANGUAGE plpgsql;
```

---

## Instrucciones de Uso

1. **Copia el script SQL** del bloque de código anterior
2. **Pégalo en Supabase**:

   - Ve a tu proyecto en Supabase
   - Navega a SQL Editor
   - Crea una nueva query
   - Pega el contenido
   - Ejecuta el script

3. **Ajusta los emails** de los equipos de ejemplo con los emails reales de los participantes

4. **Verifica la estructura** ejecutando la query de verificación al final

---

## Escalabilidad

Para adaptarlo a diferentes tamaños de torneo:

### 16 Equipos (Octavos → Cuartos → Semifinales → Final)

- Ronda 1: 8 partidos (Octavos)
- Ronda 2: 4 partidos (Cuartos)
- Ronda 3: 2 partidos (Semifinales)
- Ronda 4: 1 partido (Final)

### 4 Equipos (Solo Semifinales → Final)

- Ronda 1: 2 partidos (Semifinales)
- Ronda 2: 1 partido (Final)

La aplicación React se adaptará automáticamente según los datos en la base de datos.

---

## Notas Importantes

- **Realtime**: Asegúrate de habilitar las tablas en Replication (Paso 5)
- **RLS**: Las políticas son permisivas para simplicidad; ajusta según necesites
- **Funciones**: Puedes llamar `obtener_bracket_completo()` desde React con `supabase.rpc('obtener_bracket_completo')`
- **IDs de equipos**: El script asume IDs secuenciales 1-8; ajusta si es diferente
