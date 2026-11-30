/**
 * GraphiQL page, served at GET /graphql when opened in a browser.
 *
 * GraphiQL runs entirely in the browser and talks to the server over HTTP, so it
 * does not depend on the server's `graphql` version. To call protected queries, open
 * the "Headers" tab at the bottom and add:
 *   { "Authorization": "Bearer <your token>" }
 */
export const graphiqlHTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Coders App - GraphiQL</title>
    <style>
      body { height: 100vh; margin: 0; overflow: hidden; }
      #graphiql { height: 100vh; }
    </style>
    <link rel="stylesheet" href="https://unpkg.com/graphiql@3.0.9/graphiql.min.css" />
  </head>
  <body>
    <div id="graphiql">Loading GraphiQL...</div>
    <script crossorigin src="https://unpkg.com/react@18.2.0/umd/react.production.min.js"></script>
    <script crossorigin src="https://unpkg.com/react-dom@18.2.0/umd/react-dom.production.min.js"></script>
    <script crossorigin src="https://unpkg.com/graphiql@3.0.9/graphiql.min.js"></script>
    <script>
      const fetcher = GraphiQL.createFetcher({ url: "/graphql" });
      ReactDOM.createRoot(document.getElementById("graphiql")).render(
        React.createElement(GraphiQL, {
          fetcher,
          defaultEditorToolsVisibility: true,
          isHeadersEditorEnabled: true,
          defaultQuery: "# Add your token in the Headers tab: { \\"Authorization\\": \\"Bearer <token>\\" }\\n{\\n  categories\\n}\\n",
        })
      );
    </script>
  </body>
</html>`;
