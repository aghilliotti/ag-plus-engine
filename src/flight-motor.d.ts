export interface FlightOptions {
  heightAt: (x: number, z: number) => number;
  initial?: readonly [number, number, number];
  yaw?: number;
  pitch?: number;
  /** Minimum X, minimum Z, maximum X, maximum Z. */
  bounds?: readonly [number, number, number, number];
  clearance?: number;
  /** Highest free-flight altitude. Terrain clearance always takes priority. */
  ceiling?: number;
  speed?: number;
}
export interface FlightInput {
  turn?: number;
  climb?: number;
  throttle?: number;
}
export interface FlightFrame {
  eye: [number, number, number];
  yaw: number;
  pitch: number;
  speed: number;
  time: number;
}
export interface FlightMotor {
  look(turn: number, climb: number): void;
  advance(seconds: number, input?: FlightInput): FlightFrame;
  reset(): void;
  state(): FlightFrame;
}
export function createFlightMotor(options: FlightOptions): FlightMotor;
