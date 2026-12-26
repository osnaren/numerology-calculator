/** A sound that runs until told to stop (drones, pads, air). */
export interface Sustained {
  /** Stop all sources at the given audio time. Nodes clean up afterwards. */
  stop(time: number): void;
}
