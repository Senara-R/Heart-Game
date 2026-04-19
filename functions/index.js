const functions = require("firebase-functions");
const fetch = require("node-fetch");

exports.getQuestion = functions.https.onRequest(async (req, res) => {
  res.set("Access-Control-Allow-Origin", "*");

  try {
    const response = await fetch("https://marcconrad.com/uob/heart/");
    const data = await response.json();

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch question" });
  }
});

exports.validateLoginRole = functions.https.onRequest(async (req, res) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(204).send("");
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedPassword = String(password);

  const isAdmin =
    normalizedEmail === "admin@gmail.com" &&
    normalizedPassword === "admin123";

  return res.status(200).json({
    role: isAdmin ? "admin" : "user",
    allowed: true,
  });
});