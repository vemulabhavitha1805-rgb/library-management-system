const db = require("../models/db");

const getDashboard = (req, res) => {

    const sql = `
        SELECT
            (SELECT COUNT(*) FROM books) AS totalBooks,
            (SELECT COUNT(*) FROM members) AS totalMembers,
            (SELECT COUNT(*) FROM borrow_records WHERE status='Borrowed') AS borrowedBooks,
            (SELECT SUM(available) FROM books) AS availableBooks
    `;

    db.query(sql, (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json(result[0]);

    });

};

module.exports = {
    getDashboard
};