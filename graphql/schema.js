import { buildSchema } from "graphql";

/**
 * GraphQL schema.
 *
 * The four Mongoose models (Coder, Manager, Challenge, Submission) are translated
 * into GraphQL types. Password hashes are intentionally NOT part of any type.
 */
const schema = buildSchema(`
  """ ISO-8601 date string """
  scalar DateTime

  """ Arbitrary JSON value (test inputs/outputs can be numbers, strings, arrays...) """
  scalar JSON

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
    _id: ID!
    email: String!
    firstName: String!
    lastName: String!
    avatar: String
    about: String
    score: Float
    is_verified: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  type Manager {
    _id: ID!
    email: String!
    firstName: String!
    lastName: String!
    avatar: String
    about: String
    is_verified: Boolean
    createdAt: DateTime
    updatedAt: DateTime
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
    value: JSON
  }

  type ChallengeTest {
    weight: Float
    inputs: [TestInput!]!
    output: JSON
  }

  type Submission {
    _id: ID!
    coder: ID!
    challenge: ID!
    code: String!
    language: Language
    passed: Boolean!
    score: Float!
    submittedAt: DateTime
    createdAt: DateTime
    updatedAt: DateTime
  }

  type Challenge {
    _id: ID!
    title: String!
    manager: Manager
    category: String!
    description: String
    level: ChallengeLevel!
    code: ChallengeCode!

    """ Only returned by the 'challenge(id)' query, never by the list query """
    tests: [ChallengeTest!]

    """ Percentage of coders who attempted the challenge and solved it """
    solution_rate: Float

    """ Waiting | Attempted | Completed (only for the logged in coder) """
    status: String

    """ The logged in coder's own submission, if there is one (by-id query only) """
    submission: Submission

    createdAt: DateTime
    updatedAt: DateTime
  }

  type Query {
    """
    All challenges, optionally filtered by category.
    Requires an "Authorization: Bearer <token>" header.
    """
    challenges(category: String): [Challenge!]!

    """ One challenge with all of its data. Requires an Authorization header. """
    challenge(id: ID!): Challenge

    """ All challenge categories (public, same as the REST endpoint). """
    categories: [String!]!
  }
`);

// Serialise Date objects (Mongoose timestamps) as ISO strings
schema.getType("DateTime").serialize = (value) =>
  value instanceof Date ? value.toISOString() : new Date(value).toISOString();

export default schema;
