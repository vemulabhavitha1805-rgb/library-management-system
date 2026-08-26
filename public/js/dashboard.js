document.addEventListener("DOMContentLoaded", async () => {
    try {
        const data = await api("/dashboard");
        document.getElementById("booksCount").textContent = data.totalBooks || 0;
        document.getElementById("membersCount").textContent = data.totalMembers || 0;
        document.getElementById("borrowedCount").textContent = data.borrowedBooks || 0;
        document.getElementById("availableCount").textContent = data.availableBooks || 0;
    } catch (error) { showPageError(error.message); }
});
