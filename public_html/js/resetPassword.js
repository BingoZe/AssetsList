async function resetPassword() {
    const resetButtn = document.getElementById("resetPassword");


    const userEmail = document.getElementById("email").value.trim();

    if (!userEmail) {
        errorPopUp("Please type your e-mail");
        return;
    }


    const { error } =
        await supabaseClient.auth.resetPasswordForEmail(userEmail);

    if (error) {
        errorPopUp(error.message);
        return;
    }

    successPopUp(
        "Password reset e-mail sent. Please check your inbox."
    );

}

async function newPassword() {

    const userEmail = document.getElementById("email").value.trim();

    if (!userEmail) {
        errorPopUp("Please type your e-mail");
        return;
    }

    await supabase.auth.updateUser({
      password: novaPassword
    });
    const { error } =
        await supabaseClient.auth.resetPasswordForEmail(userEmail);

    if (error) {
        errorPopUp(error.message);
        return;
    }

    successPopUp(
        "Password reset e-mail sent. Please check your inbox."
    );

}


