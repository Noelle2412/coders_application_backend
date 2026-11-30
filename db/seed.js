import bcrypt from "bcrypt";
import { CoderModel } from "../models/Coder.js";
import { ManagerModel } from "../models/Manager.js";
import { ChallengeModel } from "../models/Challenge.js";
import { SubmissionModel } from "../models/Submission.js";

export const seedDatabase = async () => {
  try {
    const saltRounds = 10;
    const defaultPassword = await bcrypt.hash("password123", saltRounds);

    // 1. Seed initial Coder if not present
    const existingCoder = await CoderModel.findOne();
    if (!existingCoder) {
      await CoderModel.create({
        firstName: "Ada",
        lastName: "Lovelace",
        email: "ada.lovelace@example.com",
        password: defaultPassword,
        avatar: "AL",
        about: "Pioneering computer programmer and mathematician.",
        score: 150,
        is_verified: true,
      });
      console.log("[Seed] Seeded initial Coder record.");
    }

    // 2. Seed initial Manager if not present
    const existingManager = await ManagerModel.findOne();
    if (!existingManager) {
      await ManagerModel.create({
        firstName: "Grace",
        lastName: "Hopper",
        email: "grace.hopper@example.com",
        password: defaultPassword,
        avatar: "GH",
        about: "Computer scientist and naval officer.",
        is_verified: true,
      });
      console.log("[Seed] Seeded initial Manager record.");
    }

    // 3. Seed initial Challenge if not present
    const existingChallenge = await ChallengeModel.findOne();
    if (!existingChallenge) {
      await ChallengeModel.create({
        title: "Two Sum",
        category: "Algorithms",
        description:
          "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
        level: "Easy",
        code: {
          function_name: "two_sum",
          code_text: [
            {
              language: "py",
              text: "def two_sum(nums, target):\n    # Write your solution here\n    pass",
            },
            {
              language: "js",
              text: "function twoSum(nums, target) {\n    // Write your solution here\n}",
            },
          ],
          inputs: [
            { name: "nums", type: "array" },
            { name: "target", type: "number" },
          ],
        },
        tests: [
          {
            inputs: [
              { name: "nums", value: [2, 7, 11, 15] },
              { name: "target", value: 9 },
            ],
            output: [0, 1],
          },
          {
            inputs: [
              { name: "nums", value: [3, 2, 4] },
              { name: "target", value: 6 },
            ],
            output: [1, 2],
          },
        ],
      });
      console.log("[Seed] Seeded initial Challenge record.");
      await ChallengeModel.create({
        title: "Factorial",
        category: "Algorithms",
        description:
          "### Problem Statement: Compute the factorial of a non-negative integer `n`, denoted as `n!`. The factorial of `n` is the product of all positive integers less than or equal to `n`.",
        level: "Easy",
        code: {
          function_name: "factorial",
          code_text: [
            {
              language: "py",
              text: "def factorial(n):\n    # Write your solution here\n    pass",
            },
            {
              language: "js",
              text: "function factorial(n) {\n    // Write your solution here\n}",
            },
          ],
          inputs: [{ name: "n", type: "number" }],
        },
        tests: [
          {
            inputs: [{ name: "n", value: 0 }],
            output: 1,
          },
          {
            inputs: [{ name: "n", value: 4 }],
            output: 24,
          },
        ],
      });
      console.log("[Seed] Seeded another Challenge record.");
    }

    // 4. Seed initial Submissions if not present
    const existingSubmission = await SubmissionModel.findOne();
    if (!existingSubmission) {
      const coder = existingCoder || (await CoderModel.findOne());
      const twoSumChallenge =
        existingChallenge || (await ChallengeModel.findOne({ title: "Two Sum" }));
      const factorialChallenge = await ChallengeModel.findOne({
        title: "Factorial",
      });

      if (coder && twoSumChallenge && factorialChallenge) {
        await SubmissionModel.create([
          {
            coder: coder._id,
            challenge: twoSumChallenge._id,
            language: "js",
            code: "function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const diff = target - nums[i];\n    if (map.has(diff)) return [map.get(diff), i];\n    map.set(nums[i], i);\n  }\n}",
            passed: true,
            score: 100,
          },
          {
            coder: coder._id,
            challenge: factorialChallenge._id,
            language: "js",
            code: "function factorial(n) {\n  return 0;\n}",
            passed: false,
            score: 0,
          },
        ]);
        console.log("[Seed] Seeded initial Submission records (1 passing, 1 failing).");
      }
    }
  } catch (error) {
    console.error("[Seed] Error while seeding database:", error.message);
  }
};

export default seedDatabase;
