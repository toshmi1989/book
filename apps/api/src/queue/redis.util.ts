/** Parse redis:// or rediss:// URL for BullMQ / ioredis connection options. */
export function connectionFromRedisUrl(url: string): {
  host: string;
  port: number;
  username?: string;
  password?: string;
  tls?: object;
} {
  const u = new URL(url);
  const port = u.port ? parseInt(u.port, 10) : 6379;
  const tls = u.protocol === "rediss:" ? {} : undefined;
  return {
    host: u.hostname,
    port,
    username: u.username || undefined,
    password: u.password || undefined,
    tls,
  };
}
