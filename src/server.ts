import { app } from "./app";
import { initDB } from "./config/db";
import { env } from "./config/env";

const start = async () => {
  await initDB();
  app.listen(env.PORT, () => console.log(`EventHive API listening on port ${env.PORT}`));
};

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

// Vercel runs the exported app as a serverless function
export default app;
