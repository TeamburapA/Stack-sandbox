import '@testing-library/jest-dom/vitest';

// jsdom lacks ResizeObserver, which React Flow uses to measure nodes.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
