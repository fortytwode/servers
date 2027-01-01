type ClosableTransport = { close(): Promise<void> };

export async function closeTransports<T extends ClosableTransport>(
  transports: Map<string, T>,
  sessionLogId: (sessionId: string) => string,
): Promise<void> {
  for (const [sessionId, transport] of transports) {
    try {
      console.error(`Closing transport (${sessionLogId(sessionId)})`);
      await transport.close();
    } catch {
      // The transport's error text can contain its raw session ID.
      console.error(`Error closing transport (${sessionLogId(sessionId)})`);
    } finally {
      transports.delete(sessionId);
    }
  }
}
