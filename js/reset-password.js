
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("reset-password-form");
    const passwordInput = document.getElementById("reset-password");
    const confirmInput = document.getElementById("confirm-password");
    const message = document.getElementById("reset-message");
    const submitButton = document.getElementById("reset-submit");

    if (!form || !passwordInput || !confirmInput || !message || !submitButton) {
        console.error("Reset password form elements could not be found.");
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
        form.hidden = true;
        message.textContent =
            "This password reset link is invalid or incomplete. Please request a new one.";
        return;
    }

    document.querySelectorAll("[data-password-toggle]").forEach((button) => {
        button.addEventListener("click", () => {
            const inputId = button.dataset.passwordToggle;
            const input = document.getElementById(inputId);

            if (!input) return;

            const showPassword = input.type === "password";
            input.type = showPassword ? "text" : "password";
            button.textContent = showPassword ? "Hide" : "Show";
            button.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
            button.setAttribute("aria-pressed", String(showPassword));
        });
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const password = passwordInput.value;
        const confirmation = confirmInput.value;

        message.textContent = "";

        if (password.length < 12) {
            message.textContent = "Your password must contain at least 12 characters.";
            return;
        }

        if (new TextEncoder().encode(password).length > 1024) {
            message.textContent = "Your password is too long.";
            return;
        }

        if (password !== confirmation) {
            message.textContent = "The passwords do not match.";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Updating...";

        try {
            const response = await fetch("/api/auth/reset-password", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ token, password })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error ||
                    result.message ||
                    "Unable to reset your password. Please request a new link."
                );
            }

            form.hidden = true;
            message.textContent =
                result.message ||
                "Your password has been reset successfully. You can now log in.";

            const loginLink = document.createElement("a");
            loginLink.href = "./login.html";
            loginLink.textContent = " Go to Login";
            message.appendChild(loginLink);

        } catch (error) {
            message.textContent = error.message;
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Reset Password";
        }
    });
});
