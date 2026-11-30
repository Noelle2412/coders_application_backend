import { verifyToken } from "../utils/emailService.js";

/**
 * Builds the GraphQL context from the request.
 *
 * Mirrors the REST `authorize()` middleware: the JWT is read from the
 * "Authorization: Bearer <token>" header and its payload ({ id, email, role })
 * becomes `context.user`. A missing/invalid token does NOT fail the request here,
 * because some queries (e.g. `categories`) are public. Protected resolvers call
 * `requireUser(context)` which reports the problem.
 */
export const buildContext = (req) => {
  const authHeader = req.headers?.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return {
      user: null,
      authError: "Authentication token is missing or malformed.",
    };
  }

  try {
    const decoded = verifyToken(authHeader.split(" ")[1]);
    if (!decoded?.id || !decoded?.email) {
      return { user: null, authError: "Invalid token payload." };
    }
    return {
      user: {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role ? decoded.role.toLowerCase() : null,
      },
      authError: null,
    };
  } catch (error) {
    return {
      user: null,
      authError:
        error.name === "TokenExpiredError"
          ? "Token has expired. Please log in again."
          : "Invalid authentication token.",
    };
  }
};
