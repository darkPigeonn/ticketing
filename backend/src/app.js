import Fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import { config } from "./config.js";
import { connectDb } from "./plugins/db.js";
import publicRoutes from "./routes/public.js";
import adminRoutes from "./routes/admin.js";
import { seedData } from "./utils/seed.js";

export async function buildApp() {
  const app = Fastify({ logger: true });
  app.decorate("config", config);

  await app.register(cors, {
    origin: [config.frontendUrl]
  });
  await app.register(multipart);
  await app.register(jwt, {
    secret: config.jwtSecret
  });

  await connectDb();
  await seedData();

  app.get("/health", async () => ({ ok: true }));
  await app.register(publicRoutes, { prefix: "/api" });
  await app.register(adminRoutes, { prefix: "/api" });

  return app;
}
