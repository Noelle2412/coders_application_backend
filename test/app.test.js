import request from "supertest";
import mongoose from "mongoose";
import app from "../app.js";
import envLoader from "../utils/envLoader.js";

describe("Coders Application Backend", () => {
  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  describe("GET /", () => {
    it("should return the welcome message", async () => {
      const res = await request(app).get("/");
      expect(res.statusCode).toBe(200);
      expect(res.text).toBe("This is the Coders App backend!");
    });
  });

  describe("envLoader", () => {
    it("should load .env.test when env is 'test'", () => {
      const result = envLoader("test");
      expect(result).toBeDefined();
    });

    it("should load .env.dev when env is 'dev'", () => {
      const result = envLoader("dev");
      expect(result).toBeDefined();
    });

    it("should load .env when env is 'prod'", () => {
      const result = envLoader("prod");
      expect(result).toBeDefined();
    });
  });

  describe("Authentication and Challenges", () => {
    let authToken;

    it("should return an unauthorized error when the user is not logged in", async () => {
      const res = await request(app).get("/challenges");
      expect(res.statusCode).toBe(401);
    });

    it("should return an unauthorized error when the user passes an invalid token", async () => {
      const res = await request(app)
        .get("/challenges")
        .set("Authorization", "Bearer invalid-token");
      expect(res.statusCode).toBe(401);
    });

    it("should return a valid token when the correct credentials are passed to the login endpoint", async () => {
      const res = await request(app).post("/coders/login").send({
        email: "ada.lovelace@example.com",
        password: "password123",
      });
      expect(res.statusCode).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(typeof res.body.token).toBe("string");
      authToken = res.body.token;
    });

    it("should return all the challenges for the coder after login", async () => {
      const res = await request(app)
        .get("/challenges")
        .set("Authorization", `Bearer ${authToken}`);
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data || res.body)).toBe(true);
    });
  });
});
