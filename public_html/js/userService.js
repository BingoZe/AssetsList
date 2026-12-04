/* USER SERVICE */


/* HELPERS */


async function getUsers(){

    try{

        const { data, error } =
            await supabaseClient
                .from("users")
                .select(`
                    *,
                    userRole(
                        userRoleId,
                        name
                    ),
                    userType(
                        userTypeId,
                        name
                    ),
                    userStatus(
                        userStatusId,
                        name
                    ),
                    department(
                        departmentId,
                        name
                    )
                `);

        if(error){

            console.log(error);

            errorPopUp(
                error.details ||
                error.message ||
                "Users could not be loaded."
            );

            return [];
        }

        return data;

    }
    catch(error){

        console.log(error);

        errorPopUp(
            error.details ||
            error.message ||
            "Users could not be loaded."
        );

        return [];
    }

}


async function createUser(user){

    const { data, error } =
        await supabaseClient
            .from("users")
            .insert([user])
            .select();

    if(error){

        console.log("ERROR:");
        console.log(error);

        return {
            success: false,
            error: error
        };
    }

    return {
        success: true,
        data: data
    };

}


function getMode(){

    try{

        return sessionStorage.getItem("mode");

    }
    catch(error){

        return [];
    }

}


/*
Helper responsável por controlar o botão
Add New User.

O botão deve ficar escondido por padrão
no HTML para evitar o flash visual.
*/
async function applyUserPermissions(){

    const technician =
        await isTechnician();

    const addUserButton =
        document.getElementById("addNewUser");

    if(!addUserButton){
        return;
    }

    if(technician){

        addUserButton.style.display = "";

    }else{

        addUserButton.style.display = "none";
    }

}


/* ------------- IMPLEMENTAÇÃO DO CRUD ------------- */


/*
-------------
CREATE
-------------
*/


async function initUserForm(){

    const userForm =
        document.querySelector(".user-form");

    if(!userForm){
        return;
    }

    userForm.addEventListener(
        "submit",
        async(event) => {

            event.preventDefault();

            const mode = getMode();

            if(mode === "edit"){

                await saveUpdatedUser();
                return;
            }

            if(mode === "view"){

                closeViewUser();
                return;
            }


            /*
            Bloqueio adicional no frontend.

            A proteção definitiva continua
            sendo feita pela RLS do Supabase.
            */
            if(!await isTechnician()){

                errorPopUp(
                    "Access denied. Your account does not have permission to create users."
                );

                return;
            }


            const firstName =
                setFirstName();

            if(!firstName){

                errorPopUp(
                    "Please enter a valid first name."
                );

                return;
            }


            const lastName =
                setLastName();

            if(!lastName){

                errorPopUp(
                    "Please enter a valid last name."
                );

                return;
            }


            const userEmail =
                document
                    .getElementById("userEmail")
                    .value
                    .trim();

            if(!userEmail){

                errorPopUp(
                    "Please enter a valid email address."
                );

                addErrorCss("userEmail");
                return;
            }

            removeErrorCss("userEmail");


            const userStatusId =
                Number(
                    document
                        .getElementById("userStatusSelect")
                        .value
                );

            if(!userStatusId){

                errorPopUp(
                    "Please select a user status."
                );

                addErrorCss("userStatusSelect");
                return;
            }

            removeErrorCss("userStatusSelect");


            const userTypeId =
                Number(
                    document
                        .getElementById("userTypeSelect")
                        .value
                );

            if(!userTypeId){

                errorPopUp(
                    "Please select a user type."
                );

                addErrorCss("userTypeSelect");
                return;
            }

            removeErrorCss("userTypeSelect");


            const departmentId =
                Number(
                    document
                        .getElementById("departmentSelect")
                        .value
                );

            if(!departmentId){

                errorPopUp(
                    "Please select a department."
                );

                addErrorCss("departmentSelect");
                return;
            }

            removeErrorCss("departmentSelect");


            const userRoleId =
                Number(
                    document
                        .getElementById("userRoleSelect")
                        .value
                );

            if(!userRoleId){

                errorPopUp(
                    "Please select a user role."
                );

                addErrorCss("userRoleSelect");
                return;
            }

            removeErrorCss("userRoleSelect");


            const user = {
                firstName,
                lastName,
                userEmail,
                userStatusId,
                userTypeId,
                departmentId,
                userRoleId
            };


            const result =
                await createUser(user);


            if(!result.success){

                if(result.error.code === "42501"){

                    errorPopUp(
                        "Access denied. Your account does not have permission to create users."
                    );

                }else{

                    errorPopUp(
                        result.error.message ||
                        "The user could not be created."
                    );
                }

                return;
            }


            successPopUp(
                "User created."
            );

            userForm.reset();

            closeViewUser();

            await renderUsers();

            await renderUsersKpi();

        }
    );

}


/*
-------------
READ
-------------
*/


async function renderUsers(users = null){

    if(!users){

        users = await getUsers();
    }


    const technician =
        await isTechnician();

    let output = "";


    users.forEach((user) => {

        
        const technicianActions = technician
            ? `
                <button
                    class="btTdItemEdit"
                    onclick="viewUser(
                        '${user.userId}',
                        'edit'
                    )">

                    <i class="fa-solid fa-pen-to-square"></i>

                </button>

                <button
                    class="btTdItemDelete"
                    onclick="deleteUser(
                        '${user.userId}'
                    )">

                    <i class="fa-solid fa-trash"></i>

                </button>
            `
            : "";

            
        output += `
            <tr>

                <td>
                    USR-${user.userId}
                </td>

                <td>
                    ${user.firstName || ""}
                    ${user.lastName || ""}
                </td>

                <td>
                    ${user.userEmail || ""}
                </td>

                <td>
                    ${user.userStatus?.name || ""}
                </td>

                <td>
                    ${user.userRole?.name || ""}
                </td>

                <td>
                    ${user.userType?.name || ""}
                </td>

                <td>

                    <button
                        class="btTdItemView"
                        onclick="viewUser(
                            '${user.userId}',
                            'view'
                        )">

                        <i class="fa-solid fa-eye"></i>

                    </button>

                    ${technicianActions}

                </td>

            </tr>
        `;

    });


    const tableBody =
        document.querySelector(".tableBody");

    if(tableBody){

        tableBody.innerHTML = output;
    }

}


/*
Renderiza o utilizador selecionado.

Somente Technician em modo edit
pode habilitar os campos.
*/
async function renderViewUser(){

    const selectedUserId =
        parseInt(
            sessionStorage.getItem(
                "viewUserId"
            )
        );

    const selectedMode =
        sessionStorage.getItem("mode");

    const technician =
        await isTechnician();

    const users =
        await getUsers();

    const viewedUser =
        users.find(
            item =>
                item.userId === selectedUserId
        );


    if(!viewedUser){

        errorPopUp(
            "User not found."
        );

        return;
    }


    document
        .getElementById("firstName")
        .value =
            viewedUser.firstName || "";


    document
        .getElementById("lastName")
        .value =
            viewedUser.lastName || "";


    document
        .getElementById("userEmail")
        .value =
            viewedUser.userEmail || "";


    /*
    Elementos com tabelas especializadas - FKs
    */

    const userStatusSelect =
        document.getElementById(
            "userStatusSelect"
        );

    userStatusSelect.value =
        String(
            viewedUser
                .userStatus
                ?.userStatusId || ""
        );


    const userTypeSelect =
        document.getElementById(
            "userTypeSelect"
        );

    userTypeSelect.value =
        String(
            viewedUser
                .userType
                ?.userTypeId || ""
        );


    const departmentSelect =
        document.getElementById(
            "departmentSelect"
        );

    departmentSelect.value =
        String(
            viewedUser
                .department
                ?.departmentId || ""
        );


    const userRoleSelect =
        document.getElementById(
            "userRoleSelect"
        );

    userRoleSelect.value =
        String(
            viewedUser
                .userRole
                ?.userRoleId || ""
        );


    /*
    Somente Technician em modo edit
    pode alterar o formulário.
    */

    if(
        selectedMode === "edit" &&
        technician
    ){

        document
            .querySelectorAll(
                "input, textarea, select"
            )
            .forEach(field => {

                field.disabled = false;

            });

    }else{

        document
            .querySelectorAll(
                "input, textarea, select"
            )
            .forEach(field => {

                field.disabled = true;

            });


        const resaveButton =
            document.querySelector(".resave");

        if(resaveButton){

            resaveButton.style.display = "none";
        }

    }


    /*
    Renderiza os ativos associados
    ao utilizador selecionado.
    */

    const assets =
        await getAssets();


    const assetAssigned =
        assets.filter(
            item =>
                item.users?.userId ===
                selectedUserId
        );


    const assetHistoryTable =
        document.querySelector(
            ".tableBodyAssetHistory"
        );


    if(assetHistoryTable){

        assetHistoryTable.innerHTML = "";
    }


    if(assetAssigned.length > 0){

        renderAssetInnerTable(
            assetAssigned
        );

    }else if(assetHistoryTable){

        const para =
            document.createElement("p");

        para.innerText =
            "No assets assigned to this user.";

        assetHistoryTable.appendChild(
            para
        );
    }

}


/*
-------------
DELETE
-------------
*/


async function deleteUser(userId){

    if(!await isTechnician()){

        errorPopUp(
            "Access denied. Your account cannot delete users."
        );

        return;
    }


    const result =
        await confirmPopUp(
            "Are you sure you want to delete it?"
        );

        console.log("RESULT ",result);
    if(!result.isConfirmed){

        return;
    }


    const { error } =
        await supabaseClient
            .from("users")
            .delete()
            .eq(
                "userId",
                userId
            );


    if(error){

        console.error(error);

        if(error.code === "42501"){

            errorPopUp(
                "Access denied. Your account does not have permission to delete users."
            );

        }else if(error.code === "23503"){

            errorPopUp(
                "This user cannot be deleted because there are assets associated with the user."
            );

        }else{

            errorPopUp(
                error.message ||
                "The user could not be deleted."
            );
        }

        return;
    }


    successPopUp(
        "User deleted."
    );

    await renderUsers();

    await renderUsersKpi();

}


/*
-------------
UPDATE
-------------
*/


async function saveUpdatedUser(){

    if(!await isTechnician()){

        errorPopUp(
            "Access denied. Your account cannot update users."
        );

        return;
    }


    const selectedUserId =
        parseInt(
            sessionStorage.getItem(
                "viewUserId"
            )
        );


    if(!selectedUserId){

        errorPopUp(
            "Invalid user record."
        );

        return;
    }


    const updatedFirstName =
        setFirstName();

    if(!updatedFirstName){

        errorPopUp(
            "Please enter a valid first name."
        );

        return;
    }


    const updatedLastName =
        setLastName();

    if(!updatedLastName){

        errorPopUp(
            "Please enter a valid last name."
        );

        return;
    }


    const userEmail =
        document
            .getElementById("userEmail")
            .value
            .trim();

    if(!userEmail){

        errorPopUp(
            "Please enter a valid email address."
        );

        addErrorCss("userEmail");
        return;
    }

    removeErrorCss("userEmail");


    const userStatusId =
        Number(
            document
                .getElementById(
                    "userStatusSelect"
                )
                .value
        );

    if(!userStatusId){

        errorPopUp(
            "Please select a user status."
        );

        addErrorCss("userStatusSelect");
        return;
    }

    removeErrorCss("userStatusSelect");


    const userTypeId =
        Number(
            document
                .getElementById(
                    "userTypeSelect"
                )
                .value
        );

    if(!userTypeId){

        errorPopUp(
            "Please select a user type."
        );

        addErrorCss("userTypeSelect");
        return;
    }

    removeErrorCss("userTypeSelect");


    const departmentId =
        Number(
            document
                .getElementById(
                    "departmentSelect"
                )
                .value
        );

    if(!departmentId){

        errorPopUp(
            "Please select a department."
        );

        addErrorCss("departmentSelect");
        return;
    }

    removeErrorCss("departmentSelect");


    const userRoleId =
        Number(
            document
                .getElementById(
                    "userRoleSelect"
                )
                .value
        );

    if(!userRoleId){

        errorPopUp(
            "Please select a user role."
        );

        addErrorCss("userRoleSelect");
        return;
    }

    removeErrorCss("userRoleSelect");


    const { error } =
        await supabaseClient
            .from("users")
            .update({
                firstName: updatedFirstName,
                lastName: updatedLastName,
                userEmail: userEmail,
                userStatusId: userStatusId,
                userTypeId: userTypeId,
                departmentId: departmentId,
                userRoleId: userRoleId
            })
            .eq(
                "userId",
                selectedUserId
            );


    if(error){

        console.error(error);

        if(error.code === "42501"){

            errorPopUp(
                "Access denied. Your account does not have permission to update users."
            );

        }else{

            errorPopUp(
                error.message ||
                "The user could not be updated."
            );
        }

        return;
    }


    successPopUp(
        "User updated."
    );

    closeViewUser();

}


/*
-------------
USER VALIDATION
-------------
*/


function setFirstName(){

    const firstName =
        document
            .getElementById("firstName")
            .value
            .trim();


    if(firstName === ""){

        document
            .getElementById("firstName")
            .classList
            .add("inputError");

        return false;
    }


    document
        .getElementById("firstName")
        .classList
        .remove("inputError");


    return firstName;

}


function setLastName(){

    const lastName =
        document
            .getElementById("lastName")
            .value
            .trim();


    if(lastName === ""){

        document
            .getElementById("lastName")
            .classList
            .add("inputError");

        return false;
    }


    document
        .getElementById("lastName")
        .classList
        .remove("inputError");


    return lastName;

}