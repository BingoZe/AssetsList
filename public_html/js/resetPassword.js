async function resetPassword() {

    const userEmail = document.getElementById("email").value.trim();

    if (!userEmail) {
        errorPopUp("Please type your e-mail");
        return;
    }

    const { error } =
        await supabaseClient.auth.resetPasswordForEmail(
            userEmail,
            {
                redirectTo: "https://assetslist.pages.dev/"
            }
        );

    if (error) {
        errorPopUp(error.message);
        return;
    }

    successPopUp(
        "Password reset e-mail sent. Please check your inbox."
    );
}

async function changePassword() {

    const password =
        document
            .getElementById("newPassword")
            .value
            .trim();

    const confirmPassword =
        document
            .getElementById("confirmPassword")
            .value
            .trim();

    if (!password) {
        errorPopUp("Please enter a password");
        return;
    }

    if (password !== confirmPassword) {
        errorPopUp("Passwords do not match");
        return;
    }

    const { error } =
        await supabaseClient.auth.updateUser({
            password: password
        });

    if (error) {
        errorPopUp(error.message);
        return;
    }

    successPopUp(
        "Password changed successfully!"
    );

    setTimeout(() => {

        window.location.hash = "";

        loadPage("pages/login.html");

    }, 1500);
}


