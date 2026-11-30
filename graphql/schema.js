import { buildSchema } from "graphql";

const schema = buildSchema(`
  enum Language {
    py
    js
  }

  enum ChallengeLevel {
    Easy
    Moderate
    Hard
  }

  type Coder {
    id: ID!
    email: String!
    lastName: String!
    firstName: String!
    avatar: String
    about: String
    score: Float!
    is_verified: Boolean!
    createdAt: String
    updatedAt: String
  }

  type Manager {
    id: ID!
    email: String!
    lastName: String!
    firstName: String!
    avatar: String
    about: String
    is_verified: Boolean!
    createdAt: String
    updatedAt: String
  }

  type CodeText {
    language: Language!
    text: String!
  }

  type CodeInput {
    name: String!
    type: String!
  }

  type ChallengeCode {
    function_name: String!
    code_text: [CodeText!]!
    inputs: [CodeInput!]!
  }

  type TestInput {
    name: String!
    value: String!
  }

  type ChallengeTest {
    weight: Float
    inputs: [TestInput!]!
    output: String!
  }

  type Challenge {
    id: ID!
    title: String!
    manager: Manager
    category: String!
    description: String
    level: ChallengeLevel!
    code: ChallengeCode!
    tests: [ChallengeTest!]!
    createdAt: String
    updatedAt: String
  }

  type Submission {
    id: ID!
    coder: Coder!
    challenge: Challenge!
    code: String!
    language: Language
    passed: Boolean!
    score: Float!
    submittedAt: String
    createdAt: String
    updatedAt: String
  }

  type AuthPayload {
    token: String!
    id: ID!
    email: String!
    firstName: String!
    lastName: String!
    role: String!
  }

  input CodeTextInput {
    language: Language!
    text: String!
  }

  input CodeParamInput {
    name: String!
    type: String!
  }

  input ChallengeCodeInput {
    function_name: String!
    code_text: [CodeTextInput!]!
    inputs: [CodeParamInput!]!
  }

  input TestCaseInputItem {
    name: String!
    value: String!
  }

  input ChallengeTestInput {
    weight: Float
    inputs: [TestCaseInputItem!]!
    output: String!
  }

  type Query {
    coders: [Coder!]!
    coder(id: ID!): Coder
    managers: [Manager!]!
    manager(id: ID!): Manager
    challenges(category: String): [Challenge!]!
    challenge(id: ID!): Challenge
    categories: [String!]!
    submissions(coderId: ID, challengeId: ID): [Submission!]!
    submission(id: ID!): Submission
  }

  type Mutation {
    loginCoder(email: String!, password: String!): AuthPayload!
    loginManager(email: String!, password: String!): AuthPayload!
    registerCoder(
      email: String!
      password: String!
      firstName: String!
      lastName: String!
    ): Coder!
    registerManager(
      email: String!
      password: String!
      firstName: String!
      lastName: String!
    ): Manager!
    createChallenge(
      title: String!
      category: String!
      description: String
      level: ChallengeLevel!
      code: ChallengeCodeInput!
      tests: [ChallengeTestInput!]!
    ): Challenge!
    deleteChallenge(id: ID!): Boolean!
    submitChallenge(
      challengeId: ID!
      code: String!
      language: Language!
    ): Submission!
  }
`);

export default schema;
