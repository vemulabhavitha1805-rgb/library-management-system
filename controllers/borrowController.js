const db = require("../models/db");
const getBorrowRecords = (req, res) => db.query("SELECT br.*, m.name AS member_name, b.title AS book_title FROM borrow_records br JOIN members m ON m.member_id=br.member_id JOIN books b ON b.book_id=br.book_id ORDER BY br.created_at DESC", (err, result) => err ? res.status(500).json({ message: "Unable to load borrow records." }) : res.json(result));
const borrowBook = (req, res) => {
    const memberId = Number(req.body.member_id), bookId = Number(req.body.book_id), issueDate = req.body.issue_date, dueDate = req.body.due_date;
    if (!Number.isInteger(memberId) || !Number.isInteger(bookId) || !issueDate || !dueDate || dueDate < issueDate) return res.status(400).json({ message: "Provide a valid member, book, and issue/due dates." });
    db.getConnection((connectionErr, connection) => {
        if (connectionErr) return res.status(500).json({ message: "Unable to borrow the book." });
        connection.beginTransaction(err => {
            if (err) { connection.release(); return res.status(500).json({ message: "Unable to borrow the book." }); }
            connection.query("SELECT member_id FROM members WHERE member_id=? FOR UPDATE", [memberId], (memberErr, members) => {
                if (memberErr || !members.length) return connection.rollback(() => { connection.release(); res.status(memberErr ? 500 : 404).json({ message: memberErr ? "Unable to borrow the book." : "Member not found." }); });
                connection.query("SELECT available FROM books WHERE book_id=? FOR UPDATE", [bookId], (bookErr, books) => {
                    if (bookErr || !books.length || books[0].available < 1) return connection.rollback(() => { connection.release(); res.status(bookErr ? 500 : 400).json({ message: bookErr ? "Unable to borrow the book." : !books.length ? "Book not found." : "This book is currently unavailable." }); });
                    connection.query("INSERT INTO borrow_records (member_id, book_id, issue_date, due_date) VALUES (?, ?, ?, ?)", [memberId, bookId, issueDate, dueDate], (insertErr, result) => {
                        if (insertErr) return connection.rollback(() => { connection.release(); res.status(500).json({ message: "Unable to borrow the book." }); });
                        connection.query("UPDATE books SET available=available-1 WHERE book_id=?", [bookId], updateErr => {
                            if (updateErr) return connection.rollback(() => { connection.release(); res.status(500).json({ message: "Unable to borrow the book." }); });
                            connection.commit(commitErr => { connection.release(); return commitErr ? res.status(500).json({ message: "Unable to borrow the book." }) : res.status(201).json({ message: "Book issued successfully.", borrowId: result.insertId }); });
                        });
                    });
                });
            });
        });
    });
};
const returnBook = (req, res) => { const borrowId = Number(req.body.borrow_id); if (!Number.isInteger(borrowId)) return res.status(400).json({ message: "Provide a valid borrow record." }); db.query("UPDATE borrow_records br JOIN books b ON b.book_id=br.book_id SET br.status='Returned', br.return_date=CURDATE(), b.available=b.available+1 WHERE br.borrow_id=? AND br.status='Borrowed'", [borrowId], (err, result) => err ? res.status(500).json({ message: "Unable to return the book." }) : result.affectedRows ? res.json({ message: "Book returned successfully." }) : res.status(404).json({ message: "Active borrow record not found." })); };
module.exports = { getBorrowRecords, borrowBook, returnBook };
