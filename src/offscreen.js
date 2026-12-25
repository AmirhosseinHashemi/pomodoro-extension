chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type !== 'play-sound') return;
  const ctx = new AudioContext();
  const beep = (start, freq) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.2, ctx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + 0.35);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + 0.4);
  };
  beep(0, 880);
  beep(0.45, 1100);
  setTimeout(() => ctx.close(), 1200);
});
