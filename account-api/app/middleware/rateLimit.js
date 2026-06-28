const memoryStore = new Map();

module.exports = (options, app) => {
  return async function rateLimit(ctx, next) {
    const { limit, interval } = options;
    const ip = ctx.ip || "unknown";
    const identifier = `rateLimit:${ip}`;
    const now = Date.now();

    let count = 0;
    if (app.redis) {
      count = Number((await app.redis.get(identifier)) || 0);
    } else {
      const entry = memoryStore.get(identifier);
      if (entry && entry.expireAt > now) {
        count = entry.count;
      } else if (entry) {
        memoryStore.delete(identifier);
      }
    }

    if (count >= limit) {
      ctx.status = 429;
      ctx.body = "Too Many Requests";
      return;
    }

    if (app.redis) {
      await app.redis.incr(identifier);
      await app.redis.expire(identifier, interval);
    } else {
      const entry = memoryStore.get(identifier);
      if (entry && entry.expireAt > now) {
        entry.count += 1;
      } else {
        memoryStore.set(identifier, {
          count: 1,
          expireAt: now + interval * 1000,
        });
      }
    }

    await next();
  };
};
