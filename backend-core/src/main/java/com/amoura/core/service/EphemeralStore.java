package com.amoura.core.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Stores short-lived OTP codes, login attempt counters, and JWT blacklist entries in Redis,
 * with automatic in-memory TTL fallback when Redis is unavailable.
 */
@Service
public class EphemeralStore {

    private static final Logger log = LoggerFactory.getLogger(EphemeralStore.class);
    private final StringRedisTemplate redisTemplate;
    private final Map<String, ExpiringEntry> localFallback = new ConcurrentHashMap<>();

    public EphemeralStore(@Autowired(required = false) StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public void set(String key, String value, Duration ttl) {
        long expiresAt = System.currentTimeMillis() + ttl.toMillis();
        localFallback.put(key, new ExpiringEntry(value, expiresAt));
        if (redisTemplate != null) {
            try {
                redisTemplate.opsForValue().set(key, value, ttl);
            } catch (Exception ex) {
                log.debug("Redis unavailable for SET {}, using in-memory fallback: {}", key, ex.getMessage());
            }
        }
    }

    public String get(String key) {
        if (redisTemplate != null) {
            try {
                String val = redisTemplate.opsForValue().get(key);
                if (val != null) {
                    return val;
                }
            } catch (Exception ex) {
                log.debug("Redis unavailable for GET {}, using in-memory fallback: {}", key, ex.getMessage());
            }
        }
        ExpiringEntry entry = localFallback.get(key);
        if (entry == null) {
            return null;
        }
        if (System.currentTimeMillis() > entry.expiresAt) {
            localFallback.remove(key);
            return null;
        }
        return entry.value;
    }

    public void delete(String key) {
        localFallback.remove(key);
        if (redisTemplate != null) {
            try {
                redisTemplate.delete(key);
            } catch (Exception ex) {
                log.debug("Redis unavailable for DEL {}: {}", key, ex.getMessage());
            }
        }
    }

    public long incrementWithTtl(String key, Duration ttl) {
        if (redisTemplate != null) {
            try {
                Long val = redisTemplate.opsForValue().increment(key);
                if (val != null && val == 1L) {
                    redisTemplate.expire(key, ttl);
                }
                if (val != null) {
                    localFallback.put(key, new ExpiringEntry(String.valueOf(val), System.currentTimeMillis() + ttl.toMillis()));
                    return val;
                }
            } catch (Exception ex) {
                log.debug("Redis unavailable for INCR {}, using in-memory fallback: {}", key, ex.getMessage());
            }
        }
        ExpiringEntry cur = localFallback.get(key);
        long now = System.currentTimeMillis();
        long next = 1;
        long exp = now + ttl.toMillis();
        if (cur != null && now <= cur.expiresAt) {
            next = Long.parseLong(cur.value) + 1;
            exp = cur.expiresAt;
        }
        localFallback.put(key, new ExpiringEntry(String.valueOf(next), exp));
        return next;
    }

    public boolean exists(String key) {
        return get(key) != null;
    }

    private record ExpiringEntry(String value, long expiresAt) {
    }
}
