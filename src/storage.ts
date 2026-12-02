/** localStorage, or undefined when the browser blocks site storage (reading it can throw). */
export function safeLocalStorage(): Storage | undefined {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : undefined;
  } catch {
    return undefined;
  }
}
