"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const loginTab = document.getElementById("login-tab");
    const registerTab = document.getElementById("register-tab");

    const loginPanel = document.getElementById("login-panel");
    const registerPanel = document.getElementById("register-panel");

    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById("register-form");
    const messageBox = document.getElementById("auth-message");

    if (
        !loginTab ||
        !registerTab ||
        !loginPanel ||
        !registerPanel ||
        !loginForm ||
        !registerForm ||
        !messageBox
    ) {
        console.error("Authentication page elements are missing.");
        return;
    }

    function showMessage(message, type = "") {
        messageBox.textContent = message;
        messageBox.className = "auth-message";

        if (type) {
            messageBox.classList.add(type);
        }
    }

    function switchTab(tab) {
        const showLogin = tab === "login";

        loginPanel.hidden = !showLogin;
        registerPanel.hidden = showLogin;

        loginTab.classList.toggle("active", showLogin);
        registerTab.classList.toggle("active", !showLogin);

        loginTab.setAttribute("aria-selected", String(showLogin));
        registerTab.setAttribute("aria-selected", String(!showLogin));

        showMessage("");
    }

    function getSafeReturnTo() {
        const requested = new URLSearchParams(
            window.location.search
        ).get("returnTo");

        if (!requested) {
            return "./shop.html";
        }

        try {
            const destination = new URL(
                requested,
                window.location.origin
            );

            if (destination.origin !== window.location.origin) {
                return "./shop.html";
            }

            if (destination.pathname === "/shop.html") {
                return "./shop.html";
            }

            if (destination.pathname === "/checkout.html") {
                const artworkId = destination.searchParams.get("artworkId");

                if (!/^[1-9]\d*$/.test(artworkId || "")) {
                    return "./shop.html";
                }

                return (
                    "./checkout.html?artworkId=" +
                    encodeURIComponent(artworkId)
                );
            }
        } catch (error) {
            console.error("Invalid return destination:", error);
        }

        return "./shop.html";
    }

    async function sendRequest(url, data) {
        const response = await fetch(url, {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
    throw new Error(
        result.error ||
        result.message ||
        `The request could not be completed (HTTP ${response.status}).`
    );
}

        return result;
    }

    function setFormLoading(form, loading) {
        const button = form.querySelector(
            'button[type="submit"]'
        );

        if (!button) return;

        if (loading) {
            button.dataset.originalText = button.textContent.trim();
            button.disabled = true;
            button.textContent = "Please wait...";
        } else {
            button.disabled = false;

            if (button.dataset.originalText) {
                button.textContent = button.dataset.originalText;
                delete button.dataset.originalText;
            }
        }
    }

    loginTab.addEventListener("click", () => {
        switchTab("login");
    });

    registerTab.addEventListener("click", () => {
        switchTab("register");
    });

    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document
            .getElementById("login-email")
            .value.trim();

        const password = document.getElementById(
            "login-password"
        ).value;

        showMessage("Signing in...");
        setFormLoading(loginForm, true);

        try {
            await sendRequest("/api/auth/login", {
                email,
                password
            });

            showMessage("Login successful. Redirecting...", "success");

            window.location.assign(getSafeReturnTo());
        } catch (error) {
            showMessage(error.message, "error");
        } finally {
            setFormLoading(loginForm, false);
        }
    });


const resendVerificationButton = document.getElementById(
    "resend-verification"
);

if (resendVerificationButton) {
    resendVerificationButton.addEventListener("click", async () => {
        const email = document.getElementById("login-email").value.trim();

        if (!email) {
            showMessage("Enter your email address first.", "error");
            document.getElementById("login-email").focus();
            return;
        }

        resendVerificationButton.disabled = true;
        const originalText = resendVerificationButton.textContent;

        resendVerificationButton.textContent = "Sending...";

        try {
            const result = await sendRequest(
                "/api/auth/resend-verification",
                { email }
            );

            showMessage(
                result.message ||
                "If an unverified account exists, a new verification link will be sent.",
                "success"
            );
        } catch (error) {
            showMessage(error.message, "error");
        } finally {
            resendVerificationButton.disabled = false;
            resendVerificationButton.textContent = originalText;
        }
    });
}


    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document
            .getElementById("register-email")
            .value.trim();

        const password = document.getElementById(
            "register-password"
        ).value;

        if (password.length < 12) {
            showMessage(
                "Your password must contain at least 12 characters.",
                "error"
            );
            return;
        }

        showMessage("Creating your account...");
        setFormLoading(registerForm, true);

        try {
            const result = await sendRequest(
                "/api/auth/register",
                {
                    email,
                    password
                }
            );

            registerForm.reset();
            switchTab("login");

            showMessage(
              result.message ||
              "Account created. Please check your email for the verification link.",
              "success"
          );
        } catch (error) {
            showMessage(error.message, "error");
        } finally {
            setFormLoading(registerForm, false);
        }
    });

        document.querySelectorAll("[data-password-toggle]").forEach((button) => {
        button.addEventListener("click", () => {
            const input = document.getElementById(
                button.dataset.passwordToggle
            );

            if (!input) return;

            const showing = input.type === "text";

            input.type = showing ? "password" : "text";
            button.textContent = showing ? "Show" : "Hide";
            button.setAttribute(
                "aria-label",
                showing ? "Show password" : "Hide password"
            );
            button.setAttribute("aria-pressed", String(!showing));
        });
    });
});
