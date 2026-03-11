import { createClient } from "redis";

const redis = createClient({
    url: process.env.REDIS_URL || 'redis://127.0.0.1:6379'
});

redis.on('error', (err) => console.log('Redis Client Error', err));

if (!redis.isOpen) {
    redis.connect();
}

export default redis;