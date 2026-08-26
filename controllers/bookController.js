const db = require("../models/db");

const bookValues = (body) => ({ title: String(body.title || "").trim(), author: String(body.author || "").trim(), category: String(body.category || "").trim(), isbn: String(body.isbn || "").trim(), publisher: String(body.publisher || "").trim() || null, quantity: Number(body.quantity) });
const validBook = (book) => book.title && book.author && book.category && book.isbn && Number.isInteger(book.quantity) && book.quantity >= 0;
const dbError = (res, err) => err?.code === "ER_DUP_ENTRY" ? res.status(409).json({ message: "A book with that ISBN already exists." }) : res.status(500).json({ message: "Database operation failed." });

const addBook = (req, res) => {
    const book = bookValues(req.body);
    if (!validBook(book)) return res.status(400).json({ message: "Provide title, author, category, ISBN, and a valid quantity." });
    db.query("INSERT INTO books (title, author, category, isbn, publisher, quantity, available) VALUES (?, ?, ?, ?, ?, ?, ?)", [book.title, book.author, book.category, book.isbn, book.publisher, book.quantity, book.quantity], (err, result) => err ? dbError(res, err) : res.status(201).json({ message: "Book added successfully.", bookId: result.insertId }));
};
const getBooks = (req, res) => db.query("SELECT * FROM books ORDER BY title", (err, result) => err ? dbError(res, err) : res.json(result));
const getBookById = (req, res) => db.query("SELECT * FROM books WHERE book_id = ?", [req.params.id], (err, result) => {
    if (err) return dbError(res, err);
    return result.length ? res.json(result[0]) : res.status(404).json({ message: "Book not found." });
});
const updateBook = (req, res) => {
    const book = bookValues(req.body);
    if (!validBook(book)) return res.status(400).json({ message: "Provide complete, valid book details." });
    db.query("SELECT quantity, available FROM books WHERE book_id = ?", [req.params.id], (readErr, rows) => {
        if (readErr) return dbError(res, readErr);
        if (!rows.length) return res.status(404).json({ message: "Book not found." });
        const borrowed = rows[0].quantity - rows[0].available;
        if (book.quantity < borrowed) return res.status(400).json({ message: `Quantity cannot be below ${borrowed}, the number currently borrowed.` });
        db.query("UPDATE books SET title=?, author=?, category=?, isbn=?, publisher=?, quantity=?, available=? WHERE book_id=?", [book.title, book.author, book.category, book.isbn, book.publisher, book.quantity, book.quantity - borrowed, req.params.id], err => err ? dbError(res, err) : res.json({ message: "Book updated successfully." }));
    });
};
const deleteBook = (req, res) => db.query("DELETE FROM books WHERE book_id = ?", [req.params.id], (err, result) => {
    if (err?.code === "ER_ROW_IS_REFERENCED_2") return res.status(409).json({ message: "This book has borrow records and cannot be deleted." });
    if (err) return dbError(res, err);
    return result.affectedRows ? res.json({ message: "Book deleted successfully." }) : res.status(404).json({ message: "Book not found." });
});
const searchBooks = (req, res) => { const value = `%${String(req.query.keyword || "").trim()}%`; db.query("SELECT * FROM books WHERE title LIKE ? OR author LIKE ? OR category LIKE ? OR isbn LIKE ? ORDER BY title", [value, value, value, value], (err, result) => err ? dbError(res, err) : res.json(result)); };
module.exports = { addBook, getBooks, getBookById, updateBook, deleteBook, searchBooks };
