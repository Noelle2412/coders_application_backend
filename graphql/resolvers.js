import mongoose from "mongoose";
import { GraphQLError } from "graphql";
import { SubmissionModel } from "../models/Submission.js";
import {
  listChallengesService,
  getChallengeByIdService,
  getAllCategoriesService,
} from "../services/challengesService.js";

const gqlError = (message, code, status) =>
  new GraphQLError(message, {
    extensions: { code, http: { status } },
  });

/** Returns the authenticated user or throws an UNAUTHENTICATED error. */
const requireUser = (context) => {
  if (!context?.user) {
    throw gqlError(
      context?.authError || "Authentication required.",
      "UNAUTHENTICATED",
      401,
    );
  }
  return context.user;
};

/** Converts errors thrown by the services (which carry `statusCode`) to GraphQL errors. */
const rethrow = (error) => {
  if (error instanceof GraphQLError) throw error;
  if (error.statusCode === 403) {
    throw gqlError(error.message, "FORBIDDEN", 403);
  }
  throw error;
};

/**
 * Root resolvers (used as `rootValue`). They reuse the existing services so
 * that the tailored data (status, solution_rate, role based filtering) is
 * exactly the same as in the REST API.
 */
const rootValue = {
  challenges: async ({ category }, context) => {
    const user = requireUser(context);
    try {
      return await listChallengesService(user, { category });
    } catch (error) {
      rethrow(error);
    }
  },

  challenge: async ({ id }, context) => {
    const user = requireUser(context);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw gqlError(
        `Invalid ID format for parameter 'id'.`,
        "BAD_USER_INPUT",
        400,
      );
    }

    try {
      const challenge = await getChallengeByIdService(id, user, {
        includeTests: true,
      });

      if (!challenge) {
        throw gqlError("Challenge not found", "NOT_FOUND", 404);
      }

      // The coder's own submission (prefer a passing one, otherwise the latest)
      if (user.role === "coder") {
        challenge.submission = await SubmissionModel.findOne({
          challenge: challenge._id,
          coder: user.id,
        })
          .sort({ passed: -1, submittedAt: -1 })
          .lean();
      }

      return challenge;
    } catch (error) {
      rethrow(error);
    }
  },

  // Public, like GET /challenges/categories
  categories: async () => getAllCategoriesService(),
};

export default rootValue;
