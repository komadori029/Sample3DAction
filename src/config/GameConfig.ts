export const Movement = {
  speed: 5, acceleration: 24, deceleration: 32, turnSpeed: 14,
  gravity: 20, jumpSpeed: 8, dodgeSpeed: 10, dodgeDuration: .45,
  dodgeCooldown: .2, invulnerableDuration: .25, arenaLimit: 14
} as const;
export const CameraConfig = {distance: 7, yawSpeed: 2.4, pitchSpeed: 1.7, minPitch: .12, maxPitch: 1.05, followSpeed: 12} as const;
