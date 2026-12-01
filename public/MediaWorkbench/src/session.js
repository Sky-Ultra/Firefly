export class ResourceScope {
  #cleanups = new Set();
  #controller = new AbortController();
  get signal() { return this.#controller.signal; }
  assertActive() { if (this.signal.aborted) throw new DOMException('任务已清空', 'AbortError'); }
  add(cleanup) {
    let active = true;
    const release = () => {
      if (!active) return;
      active = false;
      this.#cleanups.delete(release);
      try { cleanup(); } catch { /* Continue releasing independent resources. */ }
      cleanup = null;
    };
    if (this.signal.aborted) release(); else this.#cleanups.add(release);
    return release;
  }
  url(blob) {
    this.assertActive();
    const url = URL.createObjectURL(blob);
    this.add(() => URL.revokeObjectURL(url));
    return url;
  }
  clear() {
    if (!this.signal.aborted) this.#controller.abort();
    for (const release of [...this.#cleanups]) release();
    this.#cleanups.clear();
  }
}
