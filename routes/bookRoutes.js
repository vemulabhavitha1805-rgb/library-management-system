const express = require("express");

const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");

const {
    addBook,
    getBooks,
    getBookById,
    updateBook,
    deleteBook,
    searchBooks
} = require("../controllers/bookController");

router.use(verifyToken);

// Create Book
router.post("/", addBook);

// Get All Books
router.get("/", getBooks);

// Search Books
router.get("/search", searchBooks);

// Get Single Book
router.get("/:id", getBookById);

// Update Book
router.put("/:id", updateBook);

// Delete Book
router.delete("/:id", deleteBook);

module.exports = router;
