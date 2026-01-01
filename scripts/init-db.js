import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

// Cargar variables de entorno
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    "❌ Error: Faltan las variables de entorno VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY"
  );
  console.error(
    "Por favor, asegúrate de tener un archivo .env configurado correctamente."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Datos de equipos por defecto
const equiposDefault = [
  {
    nombre_equipo: "Los Galácticos",
    jugador1_nombre: "Dani",
    jugador1_email: "dani@test.com",
    jugador2_nombre: "Carlos",
    jugador2_email: "carlos@test.com",
  },
  {
    nombre_equipo: "Dinamita FC",
    jugador1_nombre: "Marta",
    jugador1_email: "marta@test.com",
    jugador2_nombre: "Elena",
    jugador2_email: "elena@test.com",
  },
  {
    nombre_equipo: "Rayos Unidos",
    jugador1_nombre: "Javi",
    jugador1_email: "javi@test.com",
    jugador2_nombre: "Laura",
    jugador2_email: "laura@test.com",
  },
  {
    nombre_equipo: "Trueno Verde",
    jugador1_nombre: "Pablo",
    jugador1_email: "pablo@test.com",
    jugador2_nombre: "Sara",
    jugador2_email: "sara@test.com",
  },
  {
    nombre_equipo: "Furia Roja",
    jugador1_nombre: "Miguel",
    jugador1_email: "miguel@test.com",
    jugador2_nombre: "Ana",
    jugador2_email: "ana@test.com",
  },
  {
    nombre_equipo: "Águilas Doradas",
    jugador1_nombre: "Luis",
    jugador1_email: "luis@test.com",
    jugador2_nombre: "Beatriz",
    jugador2_email: "beatriz@test.com",
  },
  {
    nombre_equipo: "Leones FC",
    jugador1_nombre: "David",
    jugador1_email: "david@test.com",
    jugador2_nombre: "Clara",
    jugador2_email: "clara@test.com",
  },
  {
    nombre_equipo: "Tigres Azules",
    jugador1_nombre: "Sergio",
    jugador1_email: "sergio@test.com",
    jugador2_nombre: "Lucía",
    jugador2_email: "lucia@test.com",
  },
];

async function verificarConexion() {
  console.log("🔌 Verificando conexión con Supabase...");
  const { data, error } = await supabase
    .from("equipos")
    .select("count")
    .limit(1);

  if (error) {
    console.error("❌ Error al conectar con Supabase:", error.message);
    console.error(
      "Asegúrate de que las tablas estén creadas ejecutando el script SQL primero."
    );
    return false;
  }

  console.log("✅ Conexión exitosa con Supabase");
  return true;
}

async function limpiarDatos() {
  console.log("\n🧹 Limpiando datos existentes...");

  // Eliminar partidos primero (por las foreign keys)
  const { error: errorPartidos } = await supabase
    .from("partidos")
    .delete()
    .neq("id", 0); // Eliminar todos

  if (errorPartidos) {
    console.warn("⚠️  Advertencia al limpiar partidos:", errorPartidos.message);
  } else {
    console.log("  ✓ Partidos eliminados");
  }

  // Luego eliminar equipos
  const { error: errorEquipos } = await supabase
    .from("equipos")
    .delete()
    .neq("id", 0); // Eliminar todos

  if (errorEquipos) {
    console.warn("⚠️  Advertencia al limpiar equipos:", errorEquipos.message);
  } else {
    console.log("  ✓ Equipos eliminados");
  }
}

async function insertarEquipos() {
  console.log("\n⚽ Insertando equipos...");

  const { data, error } = await supabase
    .from("equipos")
    .insert(equiposDefault)
    .select();

  if (error) {
    console.error("❌ Error al insertar equipos:", error.message);
    throw error;
  }

  console.log(`  ✓ ${data.length} equipos insertados correctamente`);
  return data;
}

async function crearEstructuraTorneo(equipos) {
  console.log("\n🏆 Creando estructura del torneo...");

  // PASO 1: Crear la FINAL
  const { data: final, error: errorFinal } = await supabase
    .from("partidos")
    .insert({ ronda: 3, posicion_bracket: 1 })
    .select()
    .single();

  if (errorFinal) {
    console.error("❌ Error al crear la final:", errorFinal.message);
    throw errorFinal;
  }
  console.log("  ✓ Final creada");

  // PASO 2: Crear SEMIFINALES
  const semifinales = [
    { ronda: 2, posicion_bracket: 1, siguiente_partido_id: final.id },
    { ronda: 2, posicion_bracket: 2, siguiente_partido_id: final.id },
  ];

  const { data: semiData, error: errorSemi } = await supabase
    .from("partidos")
    .insert(semifinales)
    .select();

  if (errorSemi) {
    console.error("❌ Error al crear semifinales:", errorSemi.message);
    throw errorSemi;
  }
  console.log("  ✓ Semifinales creadas");

  // PASO 3: Crear CUARTOS DE FINAL con equipos asignados
  const cuartos = [
    {
      ronda: 1,
      posicion_bracket: 1,
      equipo_local_id: equipos[0].id,
      equipo_visitante_id: equipos[1].id,
      siguiente_partido_id: semiData[0].id,
    },
    {
      ronda: 1,
      posicion_bracket: 2,
      equipo_local_id: equipos[2].id,
      equipo_visitante_id: equipos[3].id,
      siguiente_partido_id: semiData[0].id,
    },
    {
      ronda: 1,
      posicion_bracket: 3,
      equipo_local_id: equipos[4].id,
      equipo_visitante_id: equipos[5].id,
      siguiente_partido_id: semiData[1].id,
    },
    {
      ronda: 1,
      posicion_bracket: 4,
      equipo_local_id: equipos[6].id,
      equipo_visitante_id: equipos[7].id,
      siguiente_partido_id: semiData[1].id,
    },
  ];

  const { data: cuartosData, error: errorCuartos } = await supabase
    .from("partidos")
    .insert(cuartos)
    .select();

  if (errorCuartos) {
    console.error("❌ Error al crear cuartos de final:", errorCuartos.message);
    throw errorCuartos;
  }
  console.log("  ✓ Cuartos de final creados con equipos asignados");

  return {
    final,
    semifinales: semiData,
    cuartos: cuartosData,
  };
}

async function verificarDatos() {
  console.log("\n📊 Verificando datos insertados...");

  // Contar equipos
  const { count: countEquipos } = await supabase
    .from("equipos")
    .select("*", { count: "exact", head: true });

  console.log(`  ✓ Equipos en la base de datos: ${countEquipos}`);

  // Contar partidos
  const { count: countPartidos } = await supabase
    .from("partidos")
    .select("*", { count: "exact", head: true });

  console.log(`  ✓ Partidos en la base de datos: ${countPartidos}`);

  // Mostrar estructura del torneo
  const { data: partidos } = await supabase
    .from("partidos")
    .select(
      `
      id,
      ronda,
      posicion_bracket,
      equipo_local:equipos!partidos_equipo_local_id_fkey(nombre_equipo),
      equipo_visitante:equipos!partidos_equipo_visitante_id_fkey(nombre_equipo)
    `
    )
    .order("ronda")
    .order("posicion_bracket");

  console.log("\n🗓️  Estructura del torneo:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  let rondaActual = null;
  partidos.forEach((partido) => {
    if (rondaActual !== partido.ronda) {
      rondaActual = partido.ronda;
      const nombreRonda =
        partido.ronda === 1
          ? "CUARTOS DE FINAL"
          : partido.ronda === 2
          ? "SEMIFINALES"
          : "FINAL";
      console.log(`\n${nombreRonda}:`);
    }

    const local = partido.equipo_local?.nombre_equipo || "TBD";
    const visitante = partido.equipo_visitante?.nombre_equipo || "TBD";
    console.log(`  ${local} vs ${visitante}`);
  });
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

async function main() {
  console.log("🎉 INICIALIZADOR DEL TORNEO DE FUTBOLÍN 🎉");
  console.log("==========================================\n");

  try {
    // Verificar conexión
    const conectado = await verificarConexion();
    if (!conectado) {
      process.exit(1);
    }

    // Limpiar datos existentes
    await limpiarDatos();

    // Insertar equipos
    const equipos = await insertarEquipos();

    // Crear estructura del torneo
    await crearEstructuraTorneo(equipos);

    // Verificar datos
    await verificarDatos();

    console.log("\n✅ ¡Inicialización completada con éxito!");
    console.log("\n🚀 Ahora puedes ejecutar: npm run dev");
    console.log("📧 Emails de prueba: dani@test.com, marta@test.com, etc.");
    console.log("🔐 Panel admin: http://localhost:3000/admin");
  } catch (error) {
    console.error("\n❌ Error durante la inicialización:", error.message);
    process.exit(1);
  }
}

main();
