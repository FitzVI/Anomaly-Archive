export const rate=60;
export const epoch=Date.UTC(2400,5,12,8);
export function initClock(c){if(!Number.isFinite(c.clock)||c.clock<epoch)c.clock=epoch;return c.clock}
export function advance(c,elapsed){initClock(c);if(Number.isFinite(elapsed)&&elapsed>0)c.clock+=elapsed*rate;return c.clock}
export function timestamp(c){return new Date(initClock(c)).toISOString().slice(0,19).replace('T',' ').replace(/-/g,'.')}
