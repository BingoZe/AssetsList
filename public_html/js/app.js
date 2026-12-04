async function initApplication() {

    supabaseClient.auth.onAuthStateChange(
        async (event, session) => {

            console.log("EVENT:", event);
            console.log("SESSION:", session);

            if (event === "PASSWORD_RECOVERY") {

                document.body.classList.add("login-mode");

                await loadPage(
                    "pages/resetPassword.html"
                );

                return;
            }
        }
    );

    const hash = window.location.hash;

    if (hash.includes("type=recovery")) {

        document.body.classList.add("login-mode");

        await loadPage(
            "pages/resetPassword.html"
        );

        return;
    }

    const session = await getSession();

    if (session) {

        document.body.classList.remove("login-mode");

        await getCurrentUser();

        await applyNavigationPermissions();

        await loadPage(
            "pages/dashboard.html"
        );

    } else {

        document.body.classList.add("login-mode");

        await loadPage(
            "pages/login.html"
        );
    }
}

document.addEventListener(
    "DOMContentLoaded",
    initApplication
);