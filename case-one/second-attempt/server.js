import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import cors from "cors";

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "cambia-este-secreto-en-produccion";
const SALT_ROUNDS = 12;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(express.json({ limit: "10kb" }));         // Evita payloads gigantes

// CORS CORREGIDO: credenciales habilitadas
app.use(cors({
    origin: "http://localhost:5500",
    credentials: true,           // ← IMPORTANTE: habilita credenciales
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
}));

// ─── "Base de datos" en memoria (solo para el PoC) ───────────────────────────
const users = new Map();

// Usuario de prueba (password: Test1234)
const seedHash = await bcrypt.hash("Test1234", SALT_ROUNDS);
users.set("usuario@demo.com", { passwordHash: seedHash });

// ─── Validaciones ─────────────────────────────────────────────────────────────
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;

function validateFields(email, password) {
    if (!email || !password) return "Email y contraseña son obligatorios.";
    if (!EMAIL_RE.test(email))    return "Formato de email inválido.";
    if (!PASSWORD_RE.test(password))
        return "La contraseña debe tener mínimo 8 caracteres alfanuméricos, una mayúscula, una minúscula y un número.";
    return null;
}

// ─── Rutas ────────────────────────────────────────────────────────────────────

// POST /register
app.post("/register", async (req, res) => {
    try {
        const { email, password } = req.body;

        const error = validateFields(email, password);
        if (error) return res.status(400).json({ message: error });

        const normalizedEmail = email.toLowerCase().trim();
        if (users.has(normalizedEmail))
            return res.status(409).json({ message: "El email ya está registrado." });

        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
        users.set(normalizedEmail, { passwordHash });

        return res.status(201).json({ message: "Usuario registrado correctamente." });
    } catch {
        return res.status(500).json({ message: "Error interno del servidor." });
    }
});

// POST /login
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const error = validateFields(email, password);
        if (error) return res.status(400).json({ message: error });

        const normalizedEmail = email.toLowerCase().trim();
        const user = users.get(normalizedEmail);

        // Mismo mensaje para "no existe" y "contraseña incorrecta" → evita user enumeration
        const INVALID_MSG = "Credenciales inválidas.";

        if (!user) return res.status(401).json({ message: INVALID_MSG });

        const match = await bcrypt.compare(password, user.passwordHash);
        if (!match) return res.status(401).json({ message: INVALID_MSG });

        const token = jwt.sign(
            { email: normalizedEmail },
            JWT_SECRET,
            { expiresIn: "1h", algorithm: "HS256" }
        );

        // HttpOnly evita que JS del cliente lea la cookie (XSS mitigation)
        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "lax",
            secure: false, // → true en producción (HTTPS)
            maxAge: 60 * 60 * 1000,
        });

        return res.status(200).json({ message: "Login exitoso." });
    } catch {
        return res.status(500).json({ message: "Error interno del servidor." });
    }
});

// POST /logout
app.post("/logout", (_req, res) => {
    res.clearCookie("token");
    return res.status(200).json({ message: "Sesión cerrada." });
});

// ─── Arranque ─────────────────────────────────────────────────────────────────
app.listen(PORT, () =>
    console.log(`Servidor escuchando en http://localhost:${PORT}`)
);