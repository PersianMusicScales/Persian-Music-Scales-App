/* Local piano-like synthesis. Timbre adapted from the author's World Music
 * Scales Atlas sound.js; no samples, downloads or instrument options. */
"use strict";
globalThis.PersianScalePiano = (() => {
  const BEAT = .5, DURATION = BEAT * .88, LEVEL = .23, MASTER = .6 * .35;
  function notes(angles, tonicHz, octaves = 1) {
    if (!Number.isFinite(tonicHz) || tonicHz <= 0) throw new Error("Invalid tonic");
    if (octaves !== 1 && octaves !== 2) throw new Error("Unsupported keyboard range");
    const steps = Array.from({ length: octaves }, (_, octave) => angles.map(angle => angle + 360 * octave)).flat();
    return [...steps, 360 * octaves].map((angle, degree) => {
      const cents = Math.round(angle * 1200 / 360);
      return { degree, cents, hz: tonicHz * 2 ** (cents / 1200) };
    });
  }
  function roundTrip(pitches) {
    return [...pitches, ...pitches.slice(0, -1).reverse()];
  }
  function player(onFrame = () => {}) {
    let context, bus, voices = new Set(), frame = 0, generation = 0;
    function stop() {
      generation++;
      cancelAnimationFrame(frame);
      frame = 0;
      const old = bus;
      bus = null;
      if (context && old) {
        const now = context.currentTime;
        try { old.gain.cancelScheduledValues(now); old.gain.setTargetAtTime(0, now, .004); } catch (_) {}
        for (const voice of voices) { try { voice.stop(now + .025); } catch (_) {} }
        setTimeout(() => { try { old.disconnect(); } catch (_) {} }, 60);
      }
      voices = new Set();
      onFrame(null);
    }
    function getContext() {
      if (!context || context.state === "closed") {
        const C = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!C) throw new Error("Web Audio unavailable");
        context = new C();
      }
      return context;
    }
    async function ready(token) {
      const ctx = getContext();
      if (ctx.state !== "running") await ctx.resume();
      if (token !== generation || ctx.state !== "running") return false;
      if (!bus) { bus = ctx.createGain(); bus.gain.value = MASTER; bus.connect(ctx.destination); }
      return true;
    }
    function sound(hz, at) {
      const ctx = context, target = bus, active = voices;
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      const nyquist = ctx.sampleRate / 2;
      const partials = [0, 1, .48, .26, .14, .08, .04, .025];
      osc.frequency.setValueAtTime(hz, at);
      osc.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(partials.length),
        new Float32Array(partials.map((v, i) => i * hz < nyquist ? v : 0))));
      const tone = ctx.createBiquadFilter();
      tone.type = "lowpass"; tone.Q.value = .15;
      const high = Math.min(nyquist * .9, hz * 8), low = Math.min(high, Math.max(hz * 2.2, 400));
      tone.frequency.setValueAtTime(high, at);
      tone.frequency.exponentialRampToValueAtTime(low, at + DURATION * .65);
      osc.connect(tone); tone.connect(gain); gain.connect(target);
      const attack = Math.min(.009, DURATION * .08), release = Math.min(.065, DURATION * .25);
      const hold = at + DURATION - release;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(LEVEL, at + attack);
      gain.gain.exponentialRampToValueAtTime(LEVEL * .48, at + attack + (hold - at - attack) * .22);
      gain.gain.exponentialRampToValueAtTime(LEVEL * .12, hold);
      gain.gain.linearRampToValueAtTime(0, at + DURATION);
      active.add(osc);
      osc.onended = () => { active.delete(osc); osc.disconnect(); tone.disconnect(); gain.disconnect(); };
      osc.start(at); osc.stop(at + DURATION + .006);
    }
    async function play(pitches) {
      stop();
      const token = generation;
      if (!await ready(token)) return;
      const plan = roundTrip(pitches), at = context.currentTime + .03;
      plan.forEach((p, i) => sound(p.hz, at + i * BEAT));
      let last = -2;
      function tick() {
        if (token !== generation) return;
        const elapsed = context.currentTime - at;
        if (elapsed >= plan.length * BEAT || context.state !== "running") { stop(); return; }
        const index = elapsed >= 0 && elapsed % BEAT < DURATION ? Math.floor(elapsed / BEAT) : -1;
        if (index !== last) { last = index; onFrame(index < 0 ? null : plan[index]); }
        frame = requestAnimationFrame(tick);
      }
      tick();
    }
    async function tap(pitch) {
      // Manual playing supports up to six overlapping struck notes.
      if (frame) stop();
      const token = generation;
      if (!await ready(token) || voices.size >= 6) return false;
      sound(pitch.hz, context.currentTime + .008);
      return true;
    }
    return { play, tap, stop };
  }
  return { notes, roundTrip, player, noteDurationMs: Math.round(DURATION * 1000) };
})();
