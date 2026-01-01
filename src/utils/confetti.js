import confetti from "canvas-confetti";

/**
 * Lanza confetti cuando se registra el ganador de la final
 */
export function celebrateWinner() {
  const count = 200;
  const defaults = {
    origin: { y: 0.7 },
  };

  function fire(particleRatio, opts) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
      spread: 26,
      startVelocity: 55,
    });
  }

  // Lanzar confetti dorado y azul
  fire(0.25, {
    spread: 26,
    startVelocity: 55,
    colors: ["#ffd700", "#00bfff"],
  });

  fire(0.2, {
    spread: 60,
    colors: ["#ffd700", "#ffffff"],
  });

  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
    colors: ["#00bfff", "#9333ea"],
  });

  fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    scalar: 1.2,
    colors: ["#ffd700"],
  });

  fire(0.1, {
    spread: 120,
    startVelocity: 45,
    colors: ["#ffffff", "#00bfff"],
  });
}

/**
 * Confetti sutil para cuando un equipo anota
 */
export function celebrateScore() {
  confetti({
    particleCount: 50,
    spread: 50,
    origin: { y: 0.6 },
    colors: ["#00bfff", "#9333ea"],
  });
}
