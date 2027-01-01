type ClosableTransport = { close(): Promise<void> };

export async function closeTransports<T extends ClosableTransport>(
  transports: Map<string, T>,
  sessionLogId: (sessionId: string) => string,
): Promise<void> {
  for (const [sessionId, transport] of transports) {
    try {
      console.error(`Closing transport (${sessionLogId(sessionId)})`);
      await transport.close();
    } catch (error) {
      console.error(
        `Error closing transport (${sessionLogId(sessionId)}):`,
        error,
      );
    } finally {
      transports.delete(sessionId);
    }
  }
}
