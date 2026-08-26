function logout() { localStorage.removeItem("token"); window.location.assign("/login"); }
async function api(url, options = {}) {
    const token = localStorage.getItem("token");
    const headers = { ...(options.headers || {}), Authorization: `Bearer ${token || ""}` };
    if (options.body) headers["Content-Type"] = "application/json";
    const response = await fetch(url, { ...options, headers });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) { logout(); throw new Error("Your session has expired."); }
    if (!response.ok) throw new Error(data.message || "Something went wrong.");
    return data;
}
function showPageError(message) { const element = document.getElementById("pageMessage"); if (element) { element.textContent = message; element.classList.remove("d-none"); } else alert(message); }
document.addEventListener("DOMContentLoaded", () => { if (!localStorage.getItem("token")) window.location.replace("/login"); });
