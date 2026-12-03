let profileInitialized = false;

/* PROFILE POPUP */
function profilePopUp() {

    
    if (profileInitialized) {
        return;
    }

    profileInitialized = true;

    document.addEventListener("click", (event) => {

        const profileButton =
            event.target.closest("#userProfile");

        const container =
            document.getElementById("profileContainer");

        if (!container) {
            return;
        }

       
        if (profileButton) {

            container.style.display =
                container.style.display === "block"
                    ? "none"
                    : "block";

            return;
        }

        
        if (
            !event.target.closest("#profileContainer")
        ) {
            container.style.display = "none";
        }

    });

}


/* RENDER PROFILE */
async function renderProfile() {

    const profileName =
        document.getElementById("profileName");

    const profileEmail =
        document.getElementById("profileEmail");

    const profileRole =
        document.getElementById("profileRole");

    const profileType =
        document.getElementById("profileType");

    // se o header ainda não foi renderizado
    if (
        !profileName ||
        !profileEmail ||
        !profileRole ||
        !profileType
    ) {
        return;
    }

    try {

        const currentProfile =
            await getCurrentUser();

        if (!currentProfile) {
            return;
        }

        const roles =
            await getUserRole();

        const users =
            await getUsers();

        const types =
            await getUserType();

        const currentEmail =
            users.find(
                item =>
                    item.userId ===
                    currentProfile.userId
            );

        const currentRole =
            roles.find(
                item =>
                    item.userRoleId ===
                    currentProfile.userRoleId
            );

        const currentType =
            types.find(
                item =>
                    item.userTypeId ===
                    currentProfile.userTypeId
            );

        profileName.textContent =
            `${currentProfile.firstName}
             ${currentProfile.lastName}`;

        profileEmail.textContent =
            currentEmail?.userEmail || "-";

        profileRole.textContent =
            currentRole?.name || "-";

        profileType.textContent =
            currentType?.name || "-";

    } catch (error) {

        console.error(
            "Render Profile Error:",
            error
        );

    }

}


/* INIT PROFILE */
async function initProfile() {

    profilePopUp();

    await renderProfile();

}
