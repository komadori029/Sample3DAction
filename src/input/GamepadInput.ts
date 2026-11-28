export class GamepadInput {
  private previous = false;
  read() {
    const pad = Array.from(navigator.getGamepads?.() ?? []).find(p => p?.connected && p.mapping === 'standard');
    let x = pad?.axes[0] ?? 0, z = pad?.axes[1] ?? 0;
    const length = Math.hypot(x,z);
    if(length < .18) { x=0; z=0; } else { const scale = Math.min(1,(length-.18)/.82)/length; x*=scale; z*=scale; }
    const pressed = pad?.buttons[0]?.pressed ?? false;
    const jump = pressed && !this.previous;
    this.previous = pressed;
    return {x,z,jump,connected:!!pad};
  }
}
