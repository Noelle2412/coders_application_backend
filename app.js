import express from "express";
import jwt from "jsonwebtoken";
import { createHandler } from "graphql-http/lib/use/express";
import envLoader from "./utils/envLoader.js";
envLoader(process.env["APP_ENV"]);

import { connectDB } from "./db/db.js";
import { seedDatabase } from "./db/seed.js";
import schema from "./graphql/schema.js";
import rootValue from "./graphql/resolvers.js";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("This is the Coders App backend!");
});

app.all(
  "/graphql",
  createHandler({
    schema,
    rootValue,
    context: (req) => {
      const authHeader = req.headers.authorization || "";
      if (authHeader.startsWith("Bearer ")) {
        const token = authHeader.slice(7);
        try {
          const user = jwt.verify(token, process.env.JWT_SECRET);
          return { user };
        } catch {
          return { user: null };
        }
      }
      return { user: null };
    },
  }),
);

// Global Error Handler for Mongoose CastError and other unhandled errors
app.use((err, req, res, next) => {
  if (err.name === "CastError") {
    return res.status(400).json({
      status: "fail",
      message: `Invalid ID format for value '${err.value}'.`,
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    status: "error",
    message: err.message || "An unexpected error occurred.",
  });
});

const PORT = process.env.PORT;

connectDB()
  .then(async () => {
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB, server not started:", err);
  });

export default app;
