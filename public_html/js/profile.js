function profilePopUp() {

    const profilePopUp = document.getElementById("userProfile");
    const container = document.getElementById("profileContainer");

    profilePopUp.addEventListener("click", () => {

        if (container.style.display === "block") {
            container.style.display = "none";
        } else {
            container.style.display = "block";
        }

    });

}


async function renderProfile() {

    const currentProfile = await getCurrentUser();
        
    const role = await getUserRole();
    const user = await getUsers();
    const type = await getUserType();
    
    const currentEmail = user.find(
            item =>item.userId === currentProfile.userId); 
    
    const currentRole = role.find(
            item =>item.userRoleId === currentProfile.userRoleId);
    
    const currentType = type.find(
            item =>item.userTypeId === currentProfile.userTypeId);
    
    document.getElementById("profileName").textContent =
        `${currentProfile.firstName} ${currentProfile.lastName}`;

    document.getElementById("profileEmail").textContent =
        currentEmail.userEmail;

    document.getElementById("profileRole").textContent =
        currentRole.name;

    document.getElementById("profileType").textContent =
        currentType.name;

}