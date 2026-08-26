const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
    res.redirect("/login");
});

router.get("/login", (req, res) => {
    res.render("login");
});

router.get("/dashboard", (req, res) => {
    res.render("dashboard");
});

router.get("/books-page", (req, res) => {
    res.render("books");
});

router.get("/members-page", (req, res) => {
    res.render("members");
});

router.get("/borrow-page", (req, res) => {
    res.render("borrow");
});

module.exports = router;