const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { URLSearchParams } = require("url");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

const contatos = [];

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        req.destroy();
        reject(new Error("Payload muito grande."));
      }
    });

    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function serveStatic(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const safePath = path
    .normalize(decodeURIComponent(requestUrl.pathname))
    .replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(PUBLIC_DIR, safePath === "/" ? "index.html" : safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Acesso negado.");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      fs.readFile(path.join(PUBLIC_DIR, "index.html"), (fallbackError, fallbackData) => {
        if (fallbackError) {
          res.writeHead(404);
          res.end("Página não encontrada.");
          return;
        }

        res.writeHead(200, { "Content-Type": mimeTypes[".html"] });
        res.end(fallbackData);
      });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": mimeTypes[ext] || "application/octet-stream",
      "Cache-Control": ext === ".html" ? "no-store" : "public, max-age=86400"
    });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/api/contatos") {
    sendJson(res, 200, { contatos });
    return;
  }

  if (req.method === "POST" && req.url === "/api/contato") {
    try {
      const body = await readBody(req);
      const contentType = req.headers["content-type"] || "";
      const data = contentType.includes("application/json")
        ? JSON.parse(body || "{}")
        : Object.fromEntries(new URLSearchParams(body));

      const contato = {
        id: crypto.randomUUID(),
        nome: String(data.nome || "").trim(),
        telefone: String(data.telefone || "").trim(),
        email: String(data.email || "").trim(),
        dataEvento: String(data.dataEvento || "").trim(),
        mensagem: String(data.mensagem || "").trim(),
        criadoEm: new Date().toISOString()
      };

      if (!contato.nome || !contato.telefone || !contato.mensagem) {
        sendJson(res, 400, {
          erro: "Preencha nome, telefone e mensagem para enviar o contato."
        });
        return;
      }

      contatos.unshift(contato);
      sendJson(res, 201, {
        mensagem: "Contato recebido com sucesso.",
        contato
      });
    } catch (error) {
      sendJson(res, 500, {
        erro: "Não foi possível processar sua mensagem agora."
      });
    }
    return;
  }

  if (req.method === "GET") {
    serveStatic(req, res);
    return;
  }

  res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Método não permitido.");
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

module.exports = server;
