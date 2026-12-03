import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

const queryClient = connectionString
  ? postgres(connectionString, {
      prepare: false,
      max: Number(process.env.DATABASE_POOL_MAX || 10),
    })
  : null;

export const db = queryClient ? drizzle(queryClient, { schema }) : null;
export { schema };
