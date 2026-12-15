import express from "express";
import bcrypt from "bcrypt";
import fs from "node:fs";
import multer from "multer";
const router = express.Router();
import dotenv from "dotenv";
import verificarAutenticacao from "./verificarAuth.js";
import Database from "better-sqlite3";
import emailjs from "@emailjs/nodejs";
import jwt from "jsonwebtoken";
import verificarResetToken from "./verificarResetToken.js";
import { getIO } from '../socket.js';
import { fileTypeFromFile } from "file-type";
import sharp from "sharp";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";

const db = new Database(
  process.env.DATABASE_PATH || "LoginSystem.db"
);
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    text TEXT NOT NULL,
    date TEXT NOT NULL DEFAULT '',
    important INTEGER NOT NULL DEFAULT 0,
    is_completed INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES usuarios(id) ON DELETE CASCADE
  )
`);


function normalizeTask(body) {
  if (
    typeof body?.text !== "string" ||
    body.text.trim().length < 5 ||
    typeof body.date !== "string" ||
    (body.date !== "" &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(body.date) ||
        Number.isNaN(Date.parse(`${body.date}T00:00:00Z`)) ||
        new Date(`${body.date}T00:00:00Z`).toISOString().slice(0, 10) !== body.date)) ||
    typeof body.important !== "boolean" ||
    typeof body.isCompleted !== "boolean"
  ) {
    return null;
  }

  return {
    text: body.text.trim(),
    date: body.date,
    important: body.important,
    isCompleted: body.isCompleted,
  };
}

function serializeTask(task) {
  return {
    ...task,
    important: Boolean(task.important),
    isCompleted: Boolean(task.isCompleted),
  };
}


fs.mkdirSync("uploads", { recursive: true });


const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads"),
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/\s+/g, "-");
    cb(null, `${timestamp}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
  }
});

const uploadFoto = (req, res, next) => {
  upload.single("foto")(req, res, (err) => {
    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        error: "IMAGE_TOO_LARGE",
        message: "The image must be no larger than 10 MB.",
      });
    }

    if (err) {
      return res.status(400).json({ error: err.message });
    }

    next();
  });
};

dotenv.config();

function getBackendBaseUrl(req) {
  return (process.env.BACKEND_URL || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");
}

emailjs.init({
  publicKey: process.env.EMAILJS_PUBLIC_KEY,
  privateKey: process.env.EMAILJS_PRIVATE_KEY
});

db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    senha TEXT NOT NULL,
    nome TEXT,
    cargo TEXT,
    urlImg TEXT, 
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.prepare(
  `
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    senha TEXT NOT NULL,
    cargo TEXT,
    urlImg TEXT, 
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`,
).run();

router.get("/dashboard", verificarAutenticacao, (req, res) => {
  res.json({
    message: "authorized acess",
    userId: req.userId,
  });
});

router.get("/user/me", verificarAutenticacao, (req, res) => {
  const stmt = db.prepare(
    "SELECT email, nome, cargo, senha, urlImg, created_at FROM usuarios WHERE id = ?",
  );
  const user = stmt.get(req.userId);

  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }
  const stmtSessions = db.prepare("SELECT jti, created_at, device_info, ip_address FROM sessions WHERE user_id = ?")
  const activeSessions = stmtSessions.all(req.userId);
  const urlImg = user.urlImg
    ? `${getBackendBaseUrl(req)}${user.urlImg.startsWith("/") ? "" : "/"}${user.urlImg}`
    : "";

  res.json({
    id: req.userId,
    email: user.email,
    nome: user.nome,
    cargo: user.cargo,
    urlImg,
    currentJti: req.jti,
    session: activeSessions,
    created_at: user.created_at
  });
});

router.put("/user/update-profile", verificarAutenticacao, uploadFoto,
  async (req, res) => {
    const { name, email, cargo, newPassword, currentPassword } = req.body || {};
    const userId = req.userId;
    if (!name) {
      return res.status(400).json({ error: "Name required" });
    }
    const stmt = db.prepare("SELECT * FROM usuarios WHERE id = ?");
    const user = stmt.get(req.userId);

    // validação email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
      return res.status(400).json({ error: "Email required" });
    }
    if (email.length > 254) {
      return res.status(400).json({ error: "Email too big" });
    }
    if (email.length < 5) {
      return res.status(400).json({ error: "Email too short" });
    }
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid Email" });
    }
    //validação nome de usuário
    if (!name) {
      return res.status(400).json({ error: "Name required" });
    }
    if (name.length < 2) {
      return res
        .status(400)
        .json({ error: "Name must be at least 2 characters" });
    }
    if (name.length > 100) {
      return res.status(400).json({ error: "Name too long" });
    }
    // validação da senha
    if (!newPassword) {
      return res.status(400).json({ error: "Password required" });
    }
    if (newPassword.length > 72) {
      return res.status(400).json({
        error: "PASSWORD_TOO_LONG",
        message: "Password must be at most 72 characters",
      });
    }
    if (newPassword.length < 5) {
      return res.status(400).json({
        error: "PASSWORD_TOO_SHORT",
        message: "Password must be at learst 4 characters",
      });
    }
    // criptografar a senha
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    try {
      const emailNormalizado = email.toLowerCase().trim();
      const existente = db
        .prepare("SELECT id FROM usuarios WHERE email = ? AND id != ?")
        .get(emailNormalizado, userId);
      if (existente) {
        return res.status(409).json({
          error: "EMAIL_ALREADY_REGISTERED",
          message: "Email address is already in use.",
        });
      }

      const user = db
        .prepare("SELECT * FROM usuarios WHERE id = ?")
        .get(userId);

      if (!user) {
        res.status(404).json({ error: "user not found" });
      }

      const isPasswordValid = await bcrypt.compare(currentPassword, user.senha);

      if (!isPasswordValid) {
        return res
          .status(401)
          .json({ error: "The current password is incorrect." });
      }
      //tipo de extensões
      const extensions = {
        "image/png": ".png",
        "image/jpeg": ".jpeg",
        "image/webp": ".webp",
        "image/gif": ".gif",
      };
      //validações
      if (req.file) {
        const finalPath = path.join(
          os.tmpdir(),
          `${crypto.randomUUID()}.webp`
        );
        //valida a extensão do arquivo
        if (!extensions[req.file.mimetype]) {
          return res.status(400).json({
            error: "Invalid file type.",
          });
        }
        //detectando o Type usando fileTypeFromFile 
        const detectedType = await fileTypeFromFile(req.file.path);

        // detectando se de fato a imagem não é diferente do mimetype
        if (!detectedType ||
          detectedType.mime !== req.file.mimetype ||
          !extensions[detectedType.mime]) {
          //deletando a imagem
          await fs.promises.unlink(req.file.path);
          return res.status(400).json({
            error: "File content does not match its MIME type.",
          })
        }
        const imageBuffer = await fs.promises.readFile(req.file.path);
        await sharp(imageBuffer, {
          animated: true,
        })
          .resize({
            width: 512,
            height: 512,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 80 })
          .toFile(finalPath);

        //criando como será salvo no banco
        const filename = `${crypto.randomUUID()}.webp`
        await fs.promises.unlink(req.file.path);
        //renomeando o arquivo salvo no multer
        await fs.promises.rename(finalPath, `uploads/${filename}`)
        //criando o modelo da url da imagem
        const relativeUrlImg = `/uploads/${filename}`;

        //montando a url
        const urlImg = relativeUrlImg
          ? `${getBackendBaseUrl(req)}/${relativeUrlImg.replace(/^\/+/, "")}`
          : "";

        const updateStmt = db.prepare(
          `UPDATE usuarios set nome = ?, email = ?, cargo = ?, senha = ?, urlImg = ? WHERE id = ?`,
        );
        const result = updateStmt.run(
          name,
          emailNormalizado,
          cargo,
          hashedPassword,
          relativeUrlImg,
          userId,
        );
        if (result.changes === 0) {
          return res.status(404).json({ error: "User not found." });
        }
        return res.json({
          message: "Profile successfully updated!",
          name,
          email: emailNormalizado,
          urlImg,
          isPasswordValid,
        });

      }
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ error: "Error updating the profile in the database." });
    }
  },
);

router.post("/user/send-link", async (req, res) => {
  try {
    const { email } = req.body;

    //verificando se há algo
    if (!email) {
      return res.status(400).json({ error: textoGenerico }, { message: textoGenerico });
    }
    //retira os espaços e deixa tudo minusculo e procura o email
    const emailNormalizado = email.toLowerCase().trim();
    const stmt = db.prepare('SELECT * FROM usuarios WHERE email = ?');

    const user = stmt.get(emailNormalizado);
    const textoGenerico = "If this email address is on file, we will send you a link!";
    if (!user) {
      return res.status(200).json({ error: textoGenerico }, { message: textoGenerico });
    }
    const frontendUrl = process.env.FRONTEND_URL?.replace(/\/$/, "");
    if (!frontendUrl) {
      throw new Error("FRONTEND_URL is not configured");
    }

    const resetToken = jwt.sign({ userId: user.id }, process.env.JWT_RESET_SECRET, { expiresIn: '1h' })

    const linkRestore = `${frontendUrl}/forgot?token=${resetToken}`

    try {
      const res = await emailjs.send(
        process.env.EMAILJS_SERVICE_ID,
        process.env.EMAILJS_TEMPLATE_ID,
        {
          name: user.nome,
          email: emailNormalizado,
          link: linkRestore,
        }
      );
      console.log("Message sent via HTTP API, Id:", res.status);
    } catch (error) {
      console.log("Erro ao enviar pela API:", error);
    }
    return res.status(200).json({
      message: error
    });
  } catch (err) {
    return res.status(500).json({ err: 'server error' })
  }
})

router.put("/user/forgot", verificarResetToken, async (req, res) => {
  const { token, newPassword } = req.body
  const userId = Number(req.userId);

  if (!token || !newPassword) {
    return res.status(400).json({ error: "A token and a new password are required." });
  }
  // validação da senha
  if (!newPassword) {
    return res.status(400).json({ error: "Password required" });
  }
  if (newPassword.length > 72) {
    return res.status(400).json({
      error: "PASSWORD_TOO_LONG",
      message: "Password must be at most 72 characters",
    });
  }
  if (newPassword.length < 5) {
    return res.status(400).json({
      error: "PASSWORD_TOO_SHORT",
      message: "Password must be at learst 4 characters",
    });
  }
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  try {
    const updateStmt = db.prepare(
      `UPDATE usuarios set senha = ? WHERE id = ?`,
    );
    const result = updateStmt.run(hashedPassword, userId)
    if (result.changes === 0) {
      return res.status(404).json({ error: "User not found and password not changed" });
    }
    return res.status(200).json({ message: "Password successfully changed!" });
  } catch (error) {
    console.error("Error updating password:", error);
    return res
      .status(500)
      .json({ error: "Error updating the profile in the database." });
  }
})
//rota de deslogar sessão de dispositivos
router.delete('/sessions/:jti', verificarAutenticacao, async (req, res) => {
  try {
    const { jti } = req.params;
    const query = db.prepare(`DELETE FROM sessions WHERE jti = ? AND user_id = ?`).run(jti, req.userId);

    if (query.changes === 0) {
      return res.status(404).json({ error: "Session not found." });
    }

    const io = getIO();
    io.to(`user_${req.userId}`).emit("session_revoked", { jti })

    if (jti === req.jti) {
      res.clearCookie("token", { httpOnly: true, secure: true, sameSite: "none" });
    }
    return res.json({ success: true, message: "Session successfully deleted!", });
  } catch (err) {
    console.error("Detailed error when deleting the session:", err);
    return res.status(500).json({ error: "Error whilst deleting the session" });
  }
})

router.post("/user/notifications", verificarAutenticacao, async (req, res) => {
  const { title, message, type } = req.body;

  const userId = req.userId;

  if (!title || !message || !type) {
    return res.status(400).json({
      error: "title, message and type required"
    });
  }

  if (
    typeof title !== "string" ||
    typeof message !== "string" ||
    typeof type !== "string"
  ) {
    return res.status(400).json({
      error: "Fields must be strings"
    });
  }

  if (!title.trim() || !message.trim()) {
    return res.status(400).json({
      error: "Title and message cannot be empty"
    });
  }
  if (title.trim().length > 100 || message.trim().length > 500) {
    return res.status(400).json({
      error: "Title or message too long"
    });
  }
  //validar tipos
  const validTypes = ['security', 'tasks', 'system'];

  if (!validTypes.includes(type)) {
    return res.status(400).json({
      error: "Invalid notification type"
    });
  }
  const cleanTitle = title.trim();
  const cleanMessage = message.trim();

  try {
    //dados da table notification
    const stmt = db.prepare(
      "INSERT INTO notifications (user_id, title, message, type, created_at) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)"
    );
    const result = stmt.run(userId, cleanTitle, cleanMessage, type);
    const notification = db.prepare(
      "SELECT id, user_id, title, message, type, created_at, is_read FROM notifications WHERE id = ?"
    ).get(result.lastInsertRowid);
    res.status(201).json(notification);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/user/notifications/me", verificarAutenticacao, async (req, res) => {
  const userId = req.userId;

  try {
    const stmt = db.prepare(
      "SELECT id, user_id, title, message, type, created_at, is_read FROM notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC"
    )
    const notifications = stmt.all(userId)

    return res.status(200).json(notifications);
  } catch (err) {
    res.status(500).json({
      error: "Failed to fetch notifications"
    });
  }
});

router.patch("/user/notifications/:id", verificarAutenticacao, async (req, res) => {
  const { is_read } = req.body;
  const { id } = req.params;
  const userId = req.userId;

  if (typeof is_read !== "number") {
    return res.status(400).json({
      error: "invalid value"
    });
  }
  const readValid = [0, 1];

  if (!readValid.includes(is_read)) {
    return res.status(400).json({
      error: "invalid value"
    });
  }
  try {
    const stmt = db.prepare(`UPDATE notifications set is_read = ? WHERE id = ? AND user_id = ?`);
    const result = stmt.run(is_read, id, userId);

    if (result.changes === 0) {
      return res.status(404).json({ error: "Notification not found" });
    }

    return res.json({
      is_read,
      id,
      userId
    });

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
})

// Logout
router.post("/logout", verificarAutenticacao, (req, res) => {
  try {
    // id do jti
    const jti = req.jti;

    if (jti) {
      // Quando usuario desloga
      const resultado = db.prepare("DELETE FROM sessions WHERE jti = ?").run(jti);
    }

    // Limpa o cookie do navegador
    res.clearCookie("token", { httpOnly: true, secure: true, sameSite: "none" });
    return res.json({ success: true, message: "You have successfully logged out!" });

  } catch (err) {
    console.error("Detailed error on logout:", err);
    return res.status(500).json({ error: "Error whilst logging out" });
  }
});

export default router;
