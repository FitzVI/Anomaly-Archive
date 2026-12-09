export const rate=60;
export const maxClock=8.64e15;
export const epoch=Date.UTC(2400,5,12,8);
export function initClock(c){if(!Number.isFinite(c.clock)||c.clock<epoch||c.clock>maxClock)c.clock=epoch;return c.clock}
export function advance(c,elapsed){initClock(c);if(Number.isFinite(elapsed)&&elapsed>0)c.clock=Math.min(maxClock,c.clock+elapsed*rate);return c.clock}
export function timestamp(c){return new Date(initClock(c)).toISOString().replace(/\.\d{3}Z$/,'').replace('T',' ').replace(/-/g,'.')}
