import dotenv from "dotenv";

function envLoader(env = "dev") {
  switch (env) {
    case "test":
      // Load test env file
      return dotenv.config({
        path: ".env.test",
      });
    case "dev":
      // Load dev env file
      return dotenv.config({
        path: ".env.dev",
      });
    case "prod":
      // Load prod env file
      return dotenv.config({
        path: ".env",
      });
    default:
      // Load dev env file
      return dotenv.config({
        path: ".env.dev",
      });
  }
}

export default envLoader;
