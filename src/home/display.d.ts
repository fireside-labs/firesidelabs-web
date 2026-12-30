export default function createDisplay(canvas: HTMLCanvasElement, split?: HTMLInputElement): {
  show(id: string, examples: unknown[], onExample: (index: number) => void): void;
  choose(index: number): void;
  pause(paused: boolean): void;
  readonly paused: boolean;
  destroy(): void;
}
