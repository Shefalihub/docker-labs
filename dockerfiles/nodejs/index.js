const http = require("http");

const PORT = 3000;

const server = http.createServer((req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8"
  });

  res.end(`
    <html>
      <head>
        <meta charset="UTF-8">
        <title>Node Docker App</title>
        <style>
          body {
            font-family: Arial;
            background: #f4f6f8;
            text-align: center;
            padding-top: 50px;
          }
          h1 { color: #333; }
        </style>
      </head>
      <body>
        <h1>🚀 Node.js running in Docker 🐳</h1>
        <p>Your Node Dockerfile is working! ✅</p>
      </body>
    </html>
  `);
});

server.listen(PORT, () => {
  console.log("Server running 🚀 on port " + PORT);
});
