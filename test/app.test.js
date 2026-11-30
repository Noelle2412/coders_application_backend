import request from "supertest";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import app from "../app.js";
import { CoderModel } from "../models/Coder.js";
import { ManagerModel } from "../models/Manager.js";
import { ChallengeModel } from "../models/Challenge.js";
import { SubmissionModel } from "../models/Submission.js";

// Dedicated test data (different from the data created by db/seed.js)
const CODER_EMAIL = "test.coder@example.com";
const MANAGER_EMAIL = "test.manager@example.com";
const PASSWORD = "TestPassword123!";

const buildChallenge = (title, managerId) => ({
  title,
  manager: managerId,
  category: "Algorithms",
  description: `Test challenge: ${title}`,
  level: "Easy",
  code: {
    function_name: "add",
    code_text: [
      { language: "py", text: "def add(a, b):\n    pass" },
      { language: "js", text: "function add(a, b) {\n}" },
    ],
    inputs: [
      { name: "a", type: "number" },
      { name: "b", type: "number" },
    ],
  },
  tests: [
    {
      weight: 1,
      inputs: [
        { name: "a", value: 1 },
        { name: "b", value: 2 },
      ],
      output: 3,
    },
  ],
});

describe("Authentication and Challenges API", () => {
  let coder;
  let manager;
  let completedChallenge;
  let attemptedChallenge;

  // Insert dummy data into the test database before all the tests
  beforeAll(async () => {
    // Safety guard: never write or delete data outside the test environment
    if (process.env.APP_ENV !== "test") {
      throw new Error(
        'These tests must be run with APP_ENV=test (e.g. "npm test").',
      );
    }

    const hashedPassword = await bcrypt.hash(PASSWORD, 10);

    // One coder and one manager
    coder = await CoderModel.create({
      firstName: "Test",
      lastName: "Coder",
      email: CODER_EMAIL,
      password: hashedPassword,
      is_verified: true,
    });

    manager = await ManagerModel.create({
      firstName: "Test",
      lastName: "Manager",
      email: MANAGER_EMAIL,
      password: hashedPassword,
      is_verified: true,
    });

    // Two challenges created by that manager
    completedChallenge = await ChallengeModel.create(
      buildChallenge("Test Challenge 1 (solved)", manager._id),
    );
    attemptedChallenge = await ChallengeModel.create(
      buildChallenge("Test Challenge 2 (failed)", manager._id),
    );

    // Two submissions, one for each challenge: the first passes, the second fails
    await SubmissionModel.create([
      {
        coder: coder._id,
        challenge: completedChallenge._id,
        code: "function add(a, b) { return a + b; }",
        language: "js",
        passed: true,
        score: 100,
      },
      {
        coder: coder._id,
        challenge: attemptedChallenge._id,
        code: "function add(a, b) { return a - b; }",
        language: "js",
        passed: false,
        score: 0,
      },
    ]);
  });

  // Remove all the inserted test data and close the Mongoose connection
  afterAll(async () => {
    try {
      const challengeIds = [
        completedChallenge?._id,
        attemptedChallenge?._id,
      ].filter(Boolean);

      if (coder) {
        await SubmissionModel.deleteMany({ coder: coder._id });
        await CoderModel.deleteOne({ _id: coder._id });
      }
      if (challengeIds.length > 0) {
        await SubmissionModel.deleteMany({ challenge: { $in: challengeIds } });
        await ChallengeModel.deleteMany({ _id: { $in: challengeIds } });
      }
      if (manager) {
        await ManagerModel.deleteOne({ _id: manager._id });
      }
    } finally {
      await mongoose.connection.close();
    }
  });

  describe("Authentication", () => {
    it("should return an unauthorized error when the user is not logged in", async () => {
      const res = await request(app).get("/challenges");

      expect(res.statusCode).toBe(401);
    });

    it("should return an unauthorized error when the user passes an invalid token", async () => {
      const res = await request(app)
        .get("/challenges")
        .set("Authorization", "Bearer this.is.not-a-valid-token");

      expect(res.statusCode).toBe(401);
    });

    it("should return a valid token when the correct credentials are passed to the login endpoint", async () => {
      const res = await request(app)
        .post("/coders/login")
        .send({ email: CODER_EMAIL, password: PASSWORD });

      expect(res.statusCode).toBe(200);
      expect(typeof res.body.token).toBe("string");
      expect(res.body.token.length).toBeGreaterThan(0);

      // The token must actually be accepted by a protected endpoint
      const protectedRes = await request(app)
        .get("/challenges")
        .set("Authorization", `Bearer ${res.body.token}`);

      expect(protectedRes.statusCode).toBe(200);
    });
  });

  describe("Challenges", () => {
    it("should return all the challenges for the coder after login, with one Completed and one Attempted challenge", async () => {
      // Log in as the coder inserted in beforeAll
      const loginRes = await request(app)
        .post("/coders/login")
        .send({ email: CODER_EMAIL, password: PASSWORD });

      expect(loginRes.statusCode).toBe(200);
      const token = loginRes.body.token;

      const res = await request(app)
        .get("/challenges")
        .set("Authorization", `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);

      // Only look at the two challenges created by this test suite
      // (the app may also have seeded its own challenges into the test DB)
      const ours = res.body.data.filter(
        (c) =>
          c._id === completedChallenge._id.toString() ||
          c._id === attemptedChallenge._id.toString(),
      );
      expect(ours).toHaveLength(2);

      const completed = ours.find(
        (c) => c._id === completedChallenge._id.toString(),
      );
      const attempted = ours.find(
        (c) => c._id === attemptedChallenge._id.toString(),
      );

      expect(completed.status).toBe("Completed");
      expect(attempted.status).toBe("Attempted");

      // Exactly one of each among the coder's challenges
      expect(ours.filter((c) => c.status === "Completed")).toHaveLength(1);
      expect(ours.filter((c) => c.status === "Attempted")).toHaveLength(1);
    });
  });
});
