
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("forgot-password-form");
    const emailInput = document.getElementById("forgot-email");
    const message = document.getElementById("forgot-message");
    const submitButton = document.getElementById("forgot-submit");

    if (!form || !emailInput || !message || !submitButton) {
        console.error("Forgot password form elements could not be found.");
        return;
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = emailInput.value.trim();

        message.textContent = "";
        submitButton.disabled = true;
        submitButton.textContent = "Sending...";

        try {
            const response = await fetch("/api/auth/forgot-password", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error ||
                    result.message ||
                    "Unable to process your request. Please try again."
                );
            }

            message.textContent =
                result.message ||
                "If an account exists with that email address, a password reset link will be sent.";

            form.reset();

        } catch (error) {
            console.error("Forgot password error:", error);
            message.textContent =
                error.message || "Something went wrong. Please try again.";

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Send Reset Link";
        }
    });
});
