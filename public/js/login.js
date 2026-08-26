async function login() {
    const message = document.getElementById("message");
    message.textContent = "";
    try {
        const response = await fetch("/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: document.getElementById("username").value.trim(), password: document.getElementById("password").value }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to sign in.");
        localStorage.setItem("token", data.token);
        window.location.assign("/dashboard");
    } catch (error) { message.textContent = error.message; }
}
document.addEventListener("DOMContentLoaded", () => document.getElementById("password").addEventListener("keydown", event => { if (event.key === "Enter") login(); }));
