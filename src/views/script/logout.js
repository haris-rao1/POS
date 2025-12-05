document.getElementById("logoutBtn").addEventListener("click", async function() {
    try {
        const response = await fetch("/inventory/logout", {
            method: "POST", // Use POST for security
            credentials: "include" //  Include cookies in request
        });

        if (response.ok) {
            window.location.href = "/";
        } else { 
            console.error("Logout failed");
        }
    } catch (error) {
        console.error("Error:", error);
    }
});