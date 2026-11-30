import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { CoderModel } from "../models/Coder.js";
import { ManagerModel } from "../models/Manager.js";
import { ChallengeModel } from "../models/Challenge.js";
import { SubmissionModel } from "../models/Submission.js";

function requireAuth(context, allowedRoles = []) {
  if (!context || !context.user) {
    const err = new Error("Unauthorized: Authentication required.");
    err.statusCode = 401;
    throw err;
  }
  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(context.user.role)
  ) {
    const err = new Error("Forbidden: Insufficient permissions.");
    err.statusCode = 403;
    throw err;
  }
  return context.user;
}

function serializeChallenge(doc) {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : doc;
  return {
    ...obj,
    id: obj._id.toString(),
    tests: (obj.tests || []).map((t) => ({
      ...t,
      inputs: (t.inputs || []).map((i) => ({
        name: i.name,
        value: typeof i.value === "string" ? i.value : JSON.stringify(i.value),
      })),
      output:
        typeof t.output === "string" ? t.output : JSON.stringify(t.output),
    })),
  };
}

const rootValue = {
  // Queries
  coders: async (_, context) => {
    requireAuth(context);
    return CoderModel.find().select("-password");
  },

  coder: async ({ id }, context) => {
    requireAuth(context);
    return CoderModel.findById(id).select("-password");
  },

  managers: async (_, context) => {
    requireAuth(context);
    return ManagerModel.find().select("-password");
  },

  manager: async ({ id }, context) => {
    requireAuth(context);
    return ManagerModel.findById(id).select("-password");
  },

  challenges: async ({ category }, context) => {
    requireAuth(context);
    const filter = category ? { category } : {};
    const list = await ChallengeModel.find(filter).populate("manager");
    return list.map(serializeChallenge);
  },

  challenge: async ({ id }, context) => {
    requireAuth(context);
    const doc = await ChallengeModel.findById(id).populate("manager");
    return serializeChallenge(doc);
  },

  categories: async () => {
    return ChallengeModel.distinct("category");
  },

  submissions: async ({ coderId, challengeId }, context) => {
    requireAuth(context);
    const filter = {};
    if (coderId) filter.coder = coderId;
    if (challengeId) filter.challenge = challengeId;
    return SubmissionModel.find(filter).populate("coder").populate("challenge");
  },

  submission: async ({ id }, context) => {
    requireAuth(context);
    return SubmissionModel.findById(id).populate("coder").populate("challenge");
  },

  // Mutations
  loginCoder: async ({ email, password }) => {
    const coder = await CoderModel.findOne({ email: email.toLowerCase() });
    if (!coder) {
      throw new Error("Invalid email or password.");
    }
    const valid = await bcrypt.compare(password, coder.password);
    if (!valid) {
      throw new Error("Invalid email or password.");
    }
    const token = jwt.sign(
      { id: coder._id, role: "Coder" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );
    return {
      token,
      id: coder._id.toString(),
      email: coder.email,
      firstName: coder.firstName,
      lastName: coder.lastName,
      role: "Coder",
    };
  },

  loginManager: async ({ email, password }) => {
    const manager = await ManagerModel.findOne({ email: email.toLowerCase() });
    if (!manager) {
      throw new Error("Invalid email or password.");
    }
    const valid = await bcrypt.compare(password, manager.password);
    if (!valid) {
      throw new Error("Invalid email or password.");
    }
    const token = jwt.sign(
      { id: manager._id, role: "Manager" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );
    return {
      token,
      id: manager._id.toString(),
      email: manager.email,
      firstName: manager.firstName,
      lastName: manager.lastName,
      role: "Manager",
    };
  },

  registerCoder: async ({ email, password, firstName, lastName }) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const coder = await CoderModel.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
    });
    return coder;
  },

  registerManager: async ({ email, password, firstName, lastName }) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const manager = await ManagerModel.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
    });
    return manager;
  },

  createChallenge: async (args, context) => {
    const user = requireAuth(context, ["Manager"]);
    const challenge = await ChallengeModel.create({
      ...args,
      manager: user.id,
    });
    return serializeChallenge(challenge);
  },

  deleteChallenge: async ({ id }, context) => {
    requireAuth(context, ["Manager"]);
    const deleted = await ChallengeModel.findByIdAndDelete(id);
    return Boolean(deleted);
  },

  submitChallenge: async ({ challengeId, code, language }, context) => {
    const user = requireAuth(context, ["Coder"]);
    const submission = await SubmissionModel.create({
      coder: user.id,
      challenge: challengeId,
      code,
      language,
      passed: false,
      score: 0,
    });
    return submission.populate(["coder", "challenge"]);
  },
};

export default rootValue;
