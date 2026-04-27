import { randomUUID } from "node:crypto";
import { getDb, toObjectId } from "../plugins/db.js";

export default async function publicRoutes(fastify) {
  fastify.get("/tickets", async (request) => {
    const db = getDb();
    const { category } = request.query;
    const query = category ? { category } : {};
    const items = await db.collection("tickets").find(query).toArray();
    return {
      data: items.map((item) => ({
        id: item._id.toString(),
        name: item.name,
        category: item.category,
        price: item.price,
        stock: item.stock,
        image: item.image
      }))
    };
  });

  fastify.get("/tickets/:id", async (request, reply) => {
    const db = getDb();
    const ticket = await db.collection("tickets").findOne({ _id: toObjectId(request.params.id) });
    if (!ticket) {
      return reply.code(404).send({ message: "Tiket tidak ditemukan." });
    }
    return {
      data: {
        id: ticket._id.toString(),
        name: ticket.name,
        price: ticket.price
      }
    };
  });

  fastify.post("/orders/guest-checkout", async (request, reply) => {
    const db = getDb();
    const { ticketId, quantity, paymentMethod, buyer } = request.body;
    const ticket = await db.collection("tickets").findOne({ _id: toObjectId(ticketId) });
    if (!ticket) {
      return reply.code(404).send({ message: "Tiket tidak ditemukan." });
    }
    if (ticket.stock < quantity) {
      return reply.code(400).send({ message: "Stok tiket tidak mencukupi." });
    }

    const total = ticket.price * quantity;
    const ticketToken = randomUUID();
    await db.collection("orders").insertOne({
      invoice: `INV-${Date.now()}`,
      ticketId: ticket._id,
      eventName: ticket.name,
      quantity,
      total,
      paymentMethod,
      buyerName: buyer.name,
      buyerEmail: buyer.email,
      buyerWhatsapp: buyer.whatsapp,
      status: "paid",
      ticketToken,
      createdAt: new Date()
    });

    await db.collection("tickets").updateOne({ _id: ticket._id }, { $inc: { stock: -quantity } });
    return { data: { ticketToken } };
  });

  fastify.get("/guest/tickets/:token", async (request, reply) => {
    const db = getDb();
    const order = await db.collection("orders").findOne({ ticketToken: request.params.token });
    if (!order) {
      return reply.code(404).send({ message: "Tiket tidak ditemukan." });
    }
    return {
      data: {
        eventName: order.eventName,
        buyerName: order.buyerName,
        quantity: order.quantity,
        qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${order.ticketToken}`
      }
    };
  });

  fastify.get("/guest/tickets/:token/pdf", async (request) => {
    return {
      data: {
        url: `${fastify.config.frontendUrl}/ticket/${request.params.token}`
      }
    };
  });

  fastify.get("/guest/tickets/:token/google-wallet", async (request) => {
    return {
      data: {
        saveUrl: `https://wallet.google.com/save/${request.params.token}`
      }
    };
  });
}
