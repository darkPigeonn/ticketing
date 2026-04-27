import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { ensureAdmin } from "../plugins/auth.js";
import { getDb, toObjectId } from "../plugins/db.js";

export default async function adminRoutes(fastify) {
  fastify.post("/admin/auth/login", async (request, reply) => {
    const db = getDb();
    const { email, password } = request.body;
    const user = await db.collection("users").findOne({ email, role: "admin" });
    if (!user) {
      return reply.code(401).send({ message: "Email atau password salah." });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return reply.code(401).send({ message: "Email atau password salah." });
    }

    const token = fastify.jwt.sign({
      userId: user._id.toString(),
      role: "admin"
    });
    return { data: { token } };
  });

  fastify.get("/admin/analytics/overview", { preHandler: [ensureAdmin] }, async () => {
    const db = getDb();
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const ordersToday = await db.collection("orders").find({ createdAt: { $gte: todayStart }, status: "paid" }).toArray();
    const totalSalesToday = ordersToday.reduce((acc, item) => acc + (item.total || 0), 0);

    const top = await db.collection("orders").aggregate([
      { $match: { status: "paid" } },
      { $group: { _id: "$eventName", totalQty: { $sum: "$quantity" } } },
      { $sort: { totalQty: -1 } },
      { $limit: 1 }
    ]).toArray();

    const stockAgg = await db.collection("tickets").aggregate([{ $group: { _id: null, total: { $sum: "$stock" } } }]).toArray();
    return {
      data: {
        totalSalesToday,
        topTicketName: top[0]?._id || "-",
        remainingStock: stockAgg[0]?.total || 0
      }
    };
  });

  fastify.get("/admin/orders", { preHandler: [ensureAdmin] }, async () => {
    const db = getDb();
    const items = await db.collection("orders").find().sort({ createdAt: -1 }).toArray();
    return {
      data: items.map((item) => ({
        id: item.invoice,
        buyer: item.buyerName,
        total: item.total,
        status: item.status
      }))
    };
  });

  fastify.get("/admin/orders/:id", { preHandler: [ensureAdmin] }, async (request, reply) => {
    const db = getDb();
    const order = await db.collection("orders").findOne({ invoice: request.params.id });
    if (!order) {
      return reply.code(404).send({ message: "Order tidak ditemukan." });
    }

    return {
      data: {
        id: order.invoice,
        buyerName: order.buyerName,
        buyerEmail: order.buyerEmail,
        buyerWhatsapp: order.buyerWhatsapp,
        eventName: order.eventName,
        quantity: order.quantity,
        total: order.total,
        status: order.status
      }
    };
  });

  fastify.post("/admin/orders/:id/resend-email", { preHandler: [ensureAdmin] }, async (request, reply) => {
    const db = getDb();
    const order = await db.collection("orders").findOne({ invoice: request.params.id });
    if (!order) {
      return reply.code(404).send({ message: "Order tidak ditemukan." });
    }
    return { data: { message: "Email tiket berhasil dikirim ulang." } };
  });

  fastify.post("/admin/orders/:id/confirm-manual", { preHandler: [ensureAdmin] }, async (request, reply) => {
    const db = getDb();
    const result = await db.collection("orders").findOneAndUpdate(
      { invoice: request.params.id },
      { $set: { status: "paid" } },
      { returnDocument: "after" }
    );
    if (!result) {
      return reply.code(404).send({ message: "Order tidak ditemukan." });
    }
    return { data: { message: "Order berhasil dikonfirmasi." } };
  });

  fastify.post("/admin/files/presign", { preHandler: [ensureAdmin] }, async (request) => {
    const { folder = "tickets", extension = "jpg" } = request.body;
    const fakeName = `${folder}/${randomUUID()}.${extension}`;
    return {
      data: {
        uploadUrl: `https://storage.example.com/upload/${fakeName}?signature=fake`,
        fileUrl: `https://storage.example.com/${fakeName}`
      }
    };
  });

  fastify.post("/admin/tickets", { preHandler: [ensureAdmin] }, async (request) => {
    const db = getDb();
    const { name, category, price, stock, posterUrl } = request.body;
    const inserted = await db.collection("tickets").insertOne({
      name,
      category,
      price,
      stock,
      image: posterUrl || "https://picsum.photos/400/240?new",
      createdAt: new Date()
    });
    return { data: { id: inserted.insertedId.toString() } };
  });
}
