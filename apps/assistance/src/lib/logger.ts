type LogLevel = "info" | "warn" | "error";

export function logEvent(
  level: LogLevel,
  event: string,
  meta: Record<string, string | number | boolean | undefined> = {}
) {
  const entry = {
    timestamp: new Date().toISOString(),
    service: "assistance",
    level,
    event,
    ...meta,
  };
  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.info(line);
  }
}
