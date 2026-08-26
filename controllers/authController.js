const db = require("../models/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
    const username = String(req.body.username || "").trim();
    const password = String(req.body.password || "");
    if (username.length < 3 || password.length < 8) return res.status(400).json({ message: "Username must have 3 characters and password must have 8 characters." });
    db.query("SELECT COUNT(*) AS total FROM admins", async (countError, rows) => {
        if (countError) return res.status(500).json({ message: "Unable to create the administrator." });
        if (rows[0].total > 0) {
            const header = req.headers.authorization || "";
            const token = header.startsWith("Bearer ") ? header.slice(7) : "";
            try { jwt.verify(token, process.env.JWT_SECRET); } catch { return res.status(403).json({ message: "Only an administrator can create another administrator." }); }
        }
        try {
            const hashedPassword = await bcrypt.hash(password, 12);
            db.query("INSERT INTO admins(username, password) VALUES(?, ?)", [username, hashedPassword], (err, result) => {
                if (err?.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "That username is already in use." });
                if (err) return res.status(500).json({ message: "Unable to create the administrator." });
                return res.status(201).json({ message: "Administrator created successfully.", adminId: result.insertId });
            });
        } catch { return res.status(500).json({ message: "Unable to secure the password." }); }
    });
};

const login = (req, res) => {
    const username = String(req.body.username || "").trim();
    const password = String(req.body.password || "");
    if (!username || !password) return res.status(400).json({ message: "Enter your username and password." });
    db.query("SELECT * FROM admins WHERE username = ?", [username], async (err, result) => {
        if (err) return res.status(500).json({ message: "Unable to sign in right now." });
        if (!result.length) return res.status(401).json({ message: "Invalid username or password." });
        try {
            if (!(await bcrypt.compare(password, result[0].password))) return res.status(401).json({ message: "Invalid username or password." });
            const token = jwt.sign({ id: result[0].admin_id, username: result[0].username }, process.env.JWT_SECRET, { expiresIn: "1d" });
            return res.json({ message: "Login successful.", token });
        } catch { return res.status(500).json({ message: "Unable to sign in right now." }); }
    });
};
module.exports = { register, login };
