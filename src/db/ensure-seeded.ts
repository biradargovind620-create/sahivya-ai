import { db } from "./index";
import { medicines } from "./schema";
import { count } from "drizzle-orm";
import { runSeed } from "./seed";

let seedPromise: Promise<void> | null = null;

export async function ensureDatabaseSeeded(): Promise<void> {
  try {
    const [{ total }] = await db.select({ total: count() }).from(medicines);
    if (Number(total) >= 10) return;
  } catch {
    return;
  }

  if (!seedPromise) {
    seedPromise = runSeed()
      .catch((err) => {
        console.error("[ensureDatabaseSeeded] failed:", err);
      })
      .finally(() => {
        seedPromise = null;
      });
  }
  await seedPromise;
}
