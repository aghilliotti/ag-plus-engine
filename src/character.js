// Kinematic controller. Horizontal velocity is supplied by the caller each
// tick. Only the vertical velocity persists between ticks.
export class CharacterMotor {
  #terrain;
  #radius;
  #height;
  #options;
  #gravity;
  #jumpSpeed;
  #position;
  #grounded;
  #jumpHeld = false;
  #velocity = [0, 0, 0];

  constructor(
    terrain,
    {
      position,
      radius,
      height,
      gravity = 9.81,
      jumpSpeed = 5,
      maxSlope,
      iterations,
      snapDistance,
      stepHeight,
    },
  ) {
    if (!Number.isFinite(gravity) || gravity < 0)
      throw RangeError("Expected nonnegative gravity");
    if (!Number.isFinite(jumpSpeed) || jumpSpeed < 0)
      throw RangeError("Expected nonnegative jumpSpeed");
    this.#terrain = terrain;
    this.#radius = radius;
    this.#height = height;
    this.#gravity = gravity;
    this.#jumpSpeed = jumpSpeed;
    this.#options = { maxSlope, iterations, snapDistance, stepHeight };
    const start = terrain.moveCapsule(
      position,
      radius,
      height,
      [0, 0, 0],
      this.#options,
    );
    this.#position = start.position;
    this.#grounded = start.grounded;
  }
  // Swap static world snapshots at a simulation boundary. Recheck support
  // without snapping an airborne character down or resetting a held jump.
  setTerrain(terrain) {
    const current = terrain.moveCapsule(
      this.#position,
      this.#radius,
      this.#height,
      [0, 0, 0],
      this.#grounded
        ? this.#options
        : { ...this.#options, snapDistance: 0, stepHeight: 0 },
    );
    this.#terrain = terrain;
    this.#position = current.position;
    this.#grounded = current.grounded && this.#velocity[1] <= 0;
    if (this.#grounded) this.#velocity[1] = 0;
    return this;
  }
  get position() {
    return this.#position.slice();
  }
  get velocity() {
    return this.#velocity.slice();
  }
  get grounded() {
    return this.#grounded;
  }

  step(seconds, horizontal = [0, 0], jump = false) {
    if (!Number.isFinite(seconds) || seconds <= 0)
      throw RangeError("Expected positive seconds");
    if (
      !(Array.isArray(horizontal) || ArrayBuffer.isView(horizontal)) ||
      horizontal.length !== 2 ||
      !Number.isFinite(horizontal[0]) ||
      !Number.isFinite(horizontal[1])
    )
      throw TypeError("Expected horizontal velocity [vx, vz]");
    if (typeof jump !== "boolean") throw TypeError("Expected boolean jump");
    const launch =
      this.#grounded && jump && !this.#jumpHeld && this.#jumpSpeed > 0;
    const supported = this.#grounded && !launch;
    // A stationary character on walkable ground should not drift downhill.
    // Snap follows descending ramps, but never pulls a jumper out of the air.
    const initial = launch ? this.#jumpSpeed : this.#velocity[1];
    const vy = supported ? 0 : initial - this.#gravity * seconds;
    const delta = [
      horizontal[0] * seconds,
      (initial + vy) * 0.5 * seconds,
      horizontal[1] * seconds,
    ];
    const move = this.#terrain.moveCapsule(
      this.#position,
      this.#radius,
      this.#height,
      delta,
      supported
        ? this.#options
        : { ...this.#options, snapDistance: 0, stepHeight: 0 },
    );
    const ceiling = vy > 0 && move.contacts.some((hit) => hit.normal[1] < 0);
    this.#velocity = [
      (move.position[0] - this.#position[0]) / seconds,
      move.grounded || ceiling ? 0 : vy,
      (move.position[2] - this.#position[2]) / seconds,
    ];
    this.#position = move.position.slice();
    this.#grounded = move.grounded;
    this.#jumpHeld = jump;
    return { ...move, velocity: this.velocity };
  }
}
