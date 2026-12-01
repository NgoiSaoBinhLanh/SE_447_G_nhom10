const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const cron = require("node-cron");
const Redis = require("ioredis");
const env = require("../config/env");

const sendMessageSchema = z.object({
  matchId: z.number().int().positive(),
  partnerId: z.number().int().positive().optional(),
  loaiTinNhan: z
    .enum(["TEXT", "IMAGE", "STICKER", "SYSTEM_GIFT", "ICEBREAKER", "DATE_PLACE"])
    .default("TEXT"),
  noiDung: z.string().max(2000).optional(),
  idChuDe: z.number().int().positive().optional(),
  idDiaDiem: z.number().int().positive().optional(),
  idQuaTang: z.number().int().positive().optional(),
});

function createRedisClient() {
  try {
    const client = new Redis(env.redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    });
    client.on("error", () => {});
    return client;
  } catch {
    return null;
  }
}

function initSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.corsOrigin,
      credentials: true,
    },
  });

  const redis = createRedisClient();
  const onlineUsers = new Map(); // userId -> Set<socketId>
  const offlineNotifications = new Map(); // userId -> Array<notification>
  const videoQueue = []; // [{ userId, socketId }]

  const isUserOnline = (userId) => {
    const set = onlineUsers.get(Number(userId));
    return Boolean(set && set.size > 0);
  };

  const addOnlineSocket = (userId, socketId) => {
    const uid = Number(userId);
    if (!onlineUsers.has(uid)) onlineUsers.set(uid, new Set());
    onlineUsers.get(uid).add(socketId);
    if (redis && redis.status === "ready") {
      redis.set(`online:user:${uid}`, "1", "EX", 3600).catch(() => {});
    }
  };

  const removeOnlineSocket = (userId, socketId) => {
    const uid = Number(userId);
    const set = onlineUsers.get(uid);
    if (set) {
      set.delete(socketId);
      if (set.size === 0) {
        onlineUsers.delete(uid);
        if (redis && redis.status === "ready") {
          redis.del(`online:user:${uid}`).catch(() => {});
        }
      }
    }
  };

  const pushOfflineNotification = (partnerId, payload) => {
    const pid = Number(partnerId);
    if (!offlineNotifications.has(pid)) offlineNotifications.set(pid, []);
    offlineNotifications.get(pid).push({ ...payload, queuedAt: new Date().toISOString() });
    if (redis && redis.status === "ready") {
      redis
        .lpush(`notifications:${pid}`, JSON.stringify(payload))
        .catch(() => {});
    }
  };

  // JWT Auth middleware (UC16, UC23)
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, "");
      if (!token) {
        return next(new Error("UNAUTHORIZED: Thiếu token xác thực"));
      }
      const claims = jwt.verify(token, env.jwtAccessSecret);
      if (claims.jti && redis && redis.status === "ready") {
        const blacklisted = await redis.get(`jwt_blacklist:${claims.jti}`).catch(() => null);
        if (blacklisted) {
          return next(new Error("TOKEN_REVOKED: Phiên đã đăng xuất"));
        }
      }
      socket.user = {
        userId: Number(claims.sub),
        email: claims.email,
        role: claims.role,
        jti: claims.jti,
        token,
      };
      return next();
    } catch {
      return next(new Error("UNAUTHORIZED: Token không hợp lệ hoặc đã hết hạn"));
    }
  });

  io.on("connection", (socket) => {
    const { userId, token } = socket.user;
    addOnlineSocket(userId, socket.id);
    socket.join(`user:${userId}`);

    io.emit("presence:update", {
      userId,
      online: true,
      onlineUserIds: Array.from(onlineUsers.keys()),
    });

    // Deliver any queued offline notifications
    const queued = offlineNotifications.get(userId);
    if (queued && queued.length > 0) {
      socket.emit("notifications:queued", queued);
      offlineNotifications.delete(userId);
    }

    socket.on("health:ping", (ack) => {
      if (typeof ack === "function") {
        ack({ status: "UP", service: "backend-realtime", socketId: socket.id, userId });
      }
    });

    socket.on("chat:join", ({ matchId }) => {
      if (matchId) {
        socket.join(`match:${Number(matchId)}`);
      }
    });

    // UC16 (ActivityDiagram 10_image10.png): Persist via Core REST -> deliver online or push offline
    socket.on("chat:send", async (rawPayload, ack) => {
      try {
        const parsed = sendMessageSchema.safeParse(rawPayload);
        if (!parsed.success) {
          if (typeof ack === "function") {
            ack({ ok: false, error: "Dữ liệu tin nhắn không hợp lệ" });
          }
          return;
        }
        const data = parsed.data;
        const coreRes = await fetch(
          `${env.coreApiUrl}/chat/${data.matchId}/messages`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              loaiTinNhan: data.loaiTinNhan,
              noiDung: data.noiDung,
              idChuDe: data.idChuDe,
              idDiaDiem: data.idDiaDiem,
              idQuaTang: data.idQuaTang,
            }),
          }
        );

        const saved = await coreRes.json();
        if (!coreRes.ok) {
          if (typeof ack === "function") {
            ack({ ok: false, error: saved.message || "Không thể gửi tin nhắn" });
          }
          return;
        }

        const partnerOnline = data.partnerId ? isUserOnline(data.partnerId) : true;
        if (partnerOnline) {
          io.to(`match:${data.matchId}`).emit("chat:message", saved);
          if (data.partnerId) {
            io.to(`user:${data.partnerId}`).emit("chat:message", saved);
          }
        } else if (data.partnerId) {
          pushOfflineNotification(data.partnerId, {
            type: "NEW_MESSAGE",
            matchId: data.matchId,
            fromUserId: userId,
            preview: saved.noiDung,
          });
        }

        if (typeof ack === "function") {
          ack({ ok: true, message: saved, delivery: partnerOnline ? "DELIVERED" : "SENT" });
        }
      } catch {
        if (typeof ack === "function") {
          ack({ ok: false, error: "Mất kết nối máy chủ tin nhắn" });
        }
      }
    });

    socket.on("chat:gift", async (payload, ack) => {
      try {
        const { matchId, giftId, noiDung, partnerId } = payload || {};
        const coreRes = await fetch(`${env.coreApiUrl}/chat/${matchId}/gifts`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ giftId, noiDung }),
        });
        const result = await coreRes.json();
        if (!coreRes.ok) {
          if (typeof ack === "function") ack({ ok: false, error: result.message });
          return;
        }
        io.to(`match:${matchId}`).emit("chat:gift:received", result);
        if (partnerId) {
          io.to(`user:${partnerId}`).emit("chat:gift:received", result);
        }
        if (typeof ack === "function") ack({ ok: true, ...result });
      } catch {
        if (typeof ack === "function") ack({ ok: false, error: "Lỗi gửi quà tặng" });
      }
    });

    socket.on("chat:read", ({ matchId, messageId }) => {
      io.to(`match:${Number(matchId)}`).emit("chat:status", {
        matchId: Number(matchId),
        messageId,
        trangThai: "READ",
        readerId: userId,
      });
    });

    // UC20: WebRTC Signaling
    socket.on("video:invite", ({ matchId, partnerId, callId, callerName }) => {
      io.to(`user:${Number(partnerId)}`).emit("video:incoming", {
        matchId: Number(matchId),
        callId,
        callerId: userId,
        callerName,
      });
    });

    socket.on("video:accept", ({ matchId, partnerId, callId }) => {
      io.to(`user:${Number(partnerId)}`).emit("video:accepted", {
        matchId: Number(matchId),
        callId,
        accepterId: userId,
      });
    });

    socket.on("video:reject", ({ matchId, partnerId, callId }) => {
      io.to(`user:${Number(partnerId)}`).emit("video:rejected", {
        matchId: Number(matchId),
        callId,
        rejecterId: userId,
      });
    });

    socket.on("video:end", ({ matchId, partnerId, callId }) => {
      io.to(`user:${Number(partnerId)}`).emit("video:ended", {
        matchId: Number(matchId),
        callId,
        endedBy: userId,
      });
    });

    socket.on("webrtc:offer", ({ partnerId, sdp, matchId }) => {
      io.to(`user:${Number(partnerId)}`).emit("webrtc:offer", {
        fromUserId: userId,
        matchId,
        sdp,
      });
    });

    socket.on("webrtc:answer", ({ partnerId, sdp, matchId }) => {
      io.to(`user:${Number(partnerId)}`).emit("webrtc:answer", {
        fromUserId: userId,
        matchId,
        sdp,
      });
    });

    socket.on("webrtc:ice-candidate", ({ partnerId, candidate, matchId }) => {
      io.to(`user:${Number(partnerId)}`).emit("webrtc:ice-candidate", {
        fromUserId: userId,
        matchId,
        candidate,
      });
    });

    socket.on("video:queue:join", () => {
      const idx = videoQueue.findIndex((entry) => entry.userId !== userId);
      if (idx >= 0) {
        const peer = videoQueue.splice(idx, 1)[0];
        socket.emit("video:queue:matched", { peerUserId: peer.userId, initiator: true });
        io.to(peer.socketId).emit("video:queue:matched", { peerUserId: userId, initiator: false });
      } else if (!videoQueue.some((e) => e.userId === userId)) {
        videoQueue.push({ userId, socketId: socket.id });
        socket.emit("video:queue:waiting");
      }
    });

    socket.on("video:queue:leave", () => {
      const i = videoQueue.findIndex((e) => e.userId === userId);
      if (i >= 0) videoQueue.splice(i, 1);
    });

    // UC23: Disconnect & broadcast offline status
    socket.on("disconnect", () => {
      const qIdx = videoQueue.findIndex((e) => e.socketId === socket.id);
      if (qIdx >= 0) videoQueue.splice(qIdx, 1);
      removeOnlineSocket(userId, socket.id);
      io.emit("presence:update", {
        userId,
        online: isUserOnline(userId),
        onlineUserIds: Array.from(onlineUsers.keys()),
      });
    });
  });

  // UC09: Daily cron job at midnight to reconcile expired streaks
  cron.schedule("0 0 * * *", async () => {
    try {
      await fetch(`${env.coreApiUrl}/internal/streaks/reconcile`, {
        method: "POST",
        headers: { "X-Internal-Secret": env.internalSecret },
      });
    } catch {
      // Ignore if core service is restarting
    }
  });

  return io;
}

module.exports = { initSocketServer };
