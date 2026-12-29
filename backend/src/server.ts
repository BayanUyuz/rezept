import app from "./app.ts";
import { getPostgresPool } from "./pool.postgres.ts";

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`Server läuft auf http://localhost:${PORT}`);
});

process.on("SIGINT", async () => {
  console.log("\nServer wird beendet...");
  server.close(async () => {
    try {
      await getPostgresPool().end();
      console.log("DB-Pool geschlossen.");
    } finally {
      process.exit(0);
    }
  });
});
