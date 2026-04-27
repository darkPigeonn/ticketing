import bcrypt from "bcryptjs";
import { config } from "../config.js";
import { getDb } from "../plugins/db.js";

export async function seedData() {
  const db = getDb();
  const users = db.collection("users");
  const tickets = db.collection("tickets");

  const admin = await users.findOne({ email: config.adminEmail });
  if (!admin) {
    const hashed = await bcrypt.hash(config.adminPassword, 10);
    await users.insertOne({
      email: config.adminEmail,
      password: hashed,
      role: "admin",
      createdAt: new Date()
    });
  }

  const totalTickets = await tickets.countDocuments();
  if (totalTickets === 0) {
    await tickets.insertMany([
      {
        name: "Festival Musik 2026",
        category: "music",
        price: 350000,
        stock: 100,
        image: "https://picsum.photos/400/240?1",
        createdAt: new Date()
      },
      {
        name: "Konferensi Tech Future",
        category: "conference",
        price: 500000,
        stock: 120,
        image: "https://picsum.photos/400/240?2",
        createdAt: new Date()
      },
      {
        name: "Workshop UI/UX",
        category: "workshop",
        price: 250000,
        stock: 80,
        image: "https://picsum.photos/400/240?3",
        createdAt: new Date()
      }
    ]);
  }
}
