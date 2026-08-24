/** Buffered newline-delimited JSON line parser for split network chunks. */
export class NdjsonLineBuffer {
  private buffer = "";

  feed(chunk: string): string[] {
    this.buffer += chunk;
    const lines: string[] = [];
    while (true) {
      const newlineIndex = this.buffer.indexOf("\n");
      if (newlineIndex === -1) break;
      const line = this.buffer.slice(0, newlineIndex);
      this.buffer = this.buffer.slice(newlineIndex + 1);
      const trimmed = line.trim();
      if (trimmed) lines.push(trimmed);
    }
    return lines;
  }

  flushRemaining(): string | null {
    const trimmed = this.buffer.trim();
    this.buffer = "";
    return trimmed || null;
  }

  reset(): void {
    this.buffer = "";
  }
}
