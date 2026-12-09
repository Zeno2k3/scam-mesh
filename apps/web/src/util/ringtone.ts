/** Best-effort ring + vibration for the simulated call (browsers may block audio before a user gesture). */
let timer: ReturnType<typeof setInterval> | undefined;
let ctx: AudioContext | undefined;

function beep() {
  try {
    navigator.vibrate?.([400, 200, 400]);
    ctx ??= new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 440;
    gain.gain.value = 0.05;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch {
    // no audio available
  }
}

export function startRing() {
  stopRing();
  beep();
  timer = setInterval(beep, 1800);
}

export function stopRing() {
  if (timer) clearInterval(timer);
  timer = undefined;
  try {
    navigator.vibrate?.(0);
  } catch {
    // ignore
  }
}
