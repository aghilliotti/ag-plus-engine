export type WeatherMode = "cycle" | "clear" | "clouds" | "rain";
export interface WeatherOptions {
  /** Length of the weather loop in seconds. Defaults to 132. */
  period?: number;
  /** Starting fraction of a full cycle. */
  phase?: number;
}
/** Returns cloud cover, rain, time and daylight. Pass a reusable four-float output. */
export function createWeatherCycle(options?: WeatherOptions):
  (seconds: number, mode?: WeatherMode, out?: Float32Array) => Float32Array;
