import { MongoClient, ObjectId } from "mongodb";
import { config } from "../config.js";

let client;
let db;

export async function connectDb() {
  if (db) return db;
  client = new MongoClient(config.mongoUri);
  await client.connect();
  db = client.db(config.mongoDb);
  return db;
}

export function getDb() {
  if (!db) {
    throw new Error("Database belum terhubung.");
  }
  return db;
}

export function toObjectId(id) {
  return new ObjectId(id);
}
