const memoryStore = new Map<string, number[]>();

type RateLimitOptions = {
  windowMs: number;
  maxRequests: number;
};

type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

export function checkRateLimit(
  key: string,
  { windowMs, maxRequests }: RateLimitOptions
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;
  const existing = memoryStore.get(key) ?? [];
  const inWindow = existing.filter((timestamp) => timestamp > windowStart);

  if (inWindow.length >= maxRequests) {
    const oldest = inWindow[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    memoryStore.set(key, inWindow);
    return { allowed: false, retryAfterSeconds };
  }

  inWindow.push(now);
  memoryStore.set(key, inWindow);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? "unknown";
  }

  return request.headers.get("x-real-ip") ?? "unknown";
}
