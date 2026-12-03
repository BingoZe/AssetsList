/* MAINTENANCE SERVICE */


/* HELPERS */


async function getMaintenance(){

    try{

        const { data, error } = await supabaseClient
            .from("maintenance")
            .select(`
                *,
                assets(
                    assetId,
                    assetName,
                    serviceTag,
                    assetTypeId,
                    assetStatusId
                ),
                maintenanceCategory(
                    maintenanceCategoryId,
                    name
                ),
                maintenanceStatus(
                    maintenanceStatusId,
                    name
                ),
                maintenancePriority(
                    maintenancePriorityId,
                    name
                )
            `);

        if(error){
            console.log(error);
            errorPopUp(
                error.details ||
                error.message ||
                "Maintenance records could not be loaded."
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
            "Maintenance records could not be loaded."
        );

        return [];
    }

}


async function createMaintenance(maintenance){

    const { data, error } = await supabaseClient
        .from("maintenance")
        .insert([maintenance])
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
Add New Maintenance na página principal.

para evitar aparecer por alguns milissegundos.
*/
async function applyMaintenancePermissions(){

    const technician = await isTechnician();

    const addMaintenanceButton =
        document.getElementById("addNewMaintenance");

    if(!addMaintenanceButton){
        return;
    }

    if(technician){

        addMaintenanceButton.style.display = "";

    }else{

        addMaintenanceButton.style.display = "none";
    }

}


/* ------------- IMPLEMENTAÇÃO DO CRUD ------------- */


/*
-------------
CREATE
-------------
*/


async function initMaintenanceForm(){

    const maintenanceForm =
        document.querySelector(".maintenance-form");

    if(!maintenanceForm){
        return;
    }

    maintenanceForm.addEventListener(
        "submit",
        async(event) => {

            event.preventDefault();

            const mode = getMode();

            if(mode === "edit"){

                await updateMaintenance();
                return;
            }

            if(mode === "view"){

                closeViewMaintenance();
                return;
            }


            /*
            Proteção visual adicional.

            A proteção definitiva continua sendo
            a policy RLS do Supabase.
            */
            if(!await isTechnician()){

                errorPopUp(
                    "Access denied. Your account does not have permission to create maintenance orders."
                );

                return;
            }


            const assetId =
                Number(
                    document
                        .getElementById("assetId")
                        .value
                );

            if(!assetId){

                errorPopUp(
                    "Please select a valid asset."
                );

                addErrorCss("assetId");
                return;
            }

            removeErrorCss("assetId");


            const maintenanceCategoryId =
                Number(
                    document
                        .getElementById("maintenanceCategory")
                        .value
                );

            if(!maintenanceCategoryId){

                errorPopUp(
                    "Please select a maintenance category."
                );

                addErrorCss("maintenanceCategory");
                return;
            }

            removeErrorCss("maintenanceCategory");


            const issueDescription =
                document
                    .getElementById("issueDescription")
                    .value
                    .trim();

            if(!issueDescription){

                errorPopUp(
                    "Please enter an issue description."
                );

                addErrorCss("issueDescription");
                return;
            }

            removeErrorCss("issueDescription");


            const issueDate =
                document
                    .getElementById("issueDate")
                    .value;

            if(!issueDate){

                errorPopUp(
                    "Please enter a valid issue date."
                );

                addErrorCss("issueDate");
                return;
            }

            removeErrorCss("issueDate");


            const supportTicket =
                document
                    .getElementById("supportTicket")
                    .value
                    .trim();


            const repairCost =
                parseFloat(
                    document
                        .getElementById("repairCost")
                        .value
                ) || 0;

            if(repairCost < 0){

                errorPopUp(
                    "Repair cost cannot be negative."
                );

                addErrorCss("repairCost");
                return;
            }

            removeErrorCss("repairCost");


            const repairInvoice =
                document
                    .getElementById("repairInvoice")
                    .value
                    .trim();


            const technicianNotes =
                document
                    .getElementById("technicianNotes")
                    .value
                    .trim();


            const maintenancePriorityId =
                Number(
                    document
                        .getElementById("maintenancePriority")
                        .value
                );

            if(!maintenancePriorityId){

                errorPopUp(
                    "Please select a maintenance priority."
                );

                addErrorCss("maintenancePriority");
                return;
            }

            removeErrorCss("maintenancePriority");


            const maintenanceStatusId =
                Number(
                    document
                        .getElementById("maintenanceStatus")
                        .value
                );

            if(!maintenanceStatusId){

                errorPopUp(
                    "Please select a maintenance status."
                );

                addErrorCss("maintenanceStatus");
                return;
            }

            removeErrorCss("maintenanceStatus");


            const maintenance = {
                assetId,
                maintenanceCategoryId,
                issueDescription,
                issueDate,
                supportTicket,
                repairCost,
                repairInvoice,
                technicianNotes,
                maintenancePriorityId,
                maintenanceStatusId
            };


            const result =
                await createMaintenance(maintenance);


            if(!result.success){

                if(result.error.code === "42501"){

                    errorPopUp(
                        "Access denied. Your account does not have permission to create maintenance orders."
                    );

                }else{

                    errorPopUp(
                        result.error.message ||
                        "The maintenance order could not be created."
                    );
                }

                return;
            }


            successPopUp(
                "Maintenance order created."
            );

            maintenanceForm.reset();

            closeViewMaintenance();

            await renderMaintenance();

        }
    );

}


/*
-------------
READ
-------------
*/


async function renderMaintenance(maintenance = null){

    if(!maintenance){

        maintenance = await getMaintenance();
    }


    const technician = await isTechnician();

    let output = "";


    maintenance.forEach((maintenance) => {


        const technicianActions = technician
            ? `
                <button
                    class="btTdItemEdit"
                    onclick="viewMaintenance(
                        '${maintenance.maintenanceId}',
                        'edit'
                    )">

                    <i class="fa-solid fa-pen-to-square"></i>

                </button>

                <button
                    class="btTdItemDelete"
                    onclick="deleteMaintenance(
                        '${maintenance.maintenanceId}'
                    )">

                    <i class="fa-solid fa-trash"></i>

                </button>
            `
            : "";


        output += `
            <tr>

                <td>
                    MNT-${maintenance.maintenanceId}
                </td>

                <td>
                    AST-${maintenance.assets.assetId}
                    ${maintenance.assets.assetName}
                </td>

                <td>
                    ${maintenance.issueDescription}
                </td>

                <td>
                    ${maintenance.maintenanceCategory.name}
                </td>

                <td>
                    ${maintenance.maintenanceStatus.name}
                </td>

                <td>
                    ${maintenance.issueDate}
                </td>

                <td>
                    ${maintenance.maintenancePriority.name}
                </td>

                <td>

                    <button
                        class="btTdItemView"
                        onclick="viewMaintenance(
                            '${maintenance.maintenanceId}',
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
Renderiza uma manutenção específica.

Mesmo que um Auditor consiga alterar manualmente
sessionStorage.mode para "edit", o formulário
continuará em modo somente leitura.
*/
async function renderViewMaintenance(){

    const selectedMaintenanceId =
        parseInt(
            sessionStorage.getItem(
                "viewMaintenanceId"
            )
        );


    const selectedMode =
        sessionStorage.getItem("mode");


    const technician =
        await isTechnician();


    const maintenance =
        await getMaintenance();


    const viewedMaintenance =
        maintenance.find(
            item =>
                item.maintenanceId ===
                selectedMaintenanceId
        );


    if(!viewedMaintenance){

        errorPopUp(
            "Maintenance record not found."
        );

        return;
    }


    document
        .getElementById("assetId")
        .value =
            viewedMaintenance.assetId;


    document
        .getElementById("issueDescription")
        .value =
            viewedMaintenance.issueDescription || "";


    document
        .getElementById("issueDate")
        .value =
            viewedMaintenance.issueDate || "";


    document
        .getElementById("supportTicket")
        .value =
            viewedMaintenance.supportTicket || "";


    document
        .getElementById("repairCost")
        .value =
            viewedMaintenance.repairCost || 0;


    document
        .getElementById("technicianNotes")
        .value =
            viewedMaintenance.technicianNotes || "";


    document
        .getElementById("repairInvoice")
        .value =
            viewedMaintenance.repairInvoice || "";


    /*
    Tabelas especializadas - FKs
    */

    const maintenanceStatusSelect =
        document.getElementById(
            "maintenanceStatus"
        );

    maintenanceStatusSelect.value =
        String(
            viewedMaintenance
                .maintenanceStatus
                .maintenanceStatusId
        );


    const maintenancePrioritySelect =
        document.getElementById(
            "maintenancePriority"
        );

    maintenancePrioritySelect.value =
        String(
            viewedMaintenance
                .maintenancePriority
                .maintenancePriorityId
        );


    const maintenanceCategorySelect =
        document.getElementById(
            "maintenanceCategory"
        );

    maintenanceCategorySelect.value =
        String(
            viewedMaintenance
                .maintenanceCategory
                .maintenanceCategoryId
        );


    /*
    Somente Technician em modo edit pode
    habilitar os campos.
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
    Maintenance inner table
    */

    const maintenanceHistory =
        maintenance.filter(
            item =>
                item.assetId ===
                viewedMaintenance.assetId
        );


    renderMaintenanceInnerTable(
        maintenanceHistory
    );

}


/*
-------------
UPDATE
-------------
*/


async function updateMaintenance(){

    if(!await isTechnician()){

        errorPopUp(
            "Access denied. Your account cannot update maintenance orders."
        );

        return;
    }


    const maintenanceId =
        parseInt(
            sessionStorage.getItem(
                "viewMaintenanceId"
            )
        );


    if(!maintenanceId){

        errorPopUp(
            "Invalid maintenance record."
        );

        return;
    }


    const assetId =
        Number(
            document
                .getElementById("assetId")
                .value
        );

    if(!assetId){

        errorPopUp(
            "Please select a valid asset."
        );

        addErrorCss("assetId");
        return;
    }

    removeErrorCss("assetId");


    const issueDescription =
        document
            .getElementById("issueDescription")
            .value
            .trim();

    if(!issueDescription){

        errorPopUp(
            "Please enter an issue description."
        );

        addErrorCss("issueDescription");
        return;
    }

    removeErrorCss("issueDescription");


    const maintenanceCategoryId =
        Number(
            document
                .getElementById(
                    "maintenanceCategory"
                )
                .value
        );

    if(!maintenanceCategoryId){

        errorPopUp(
            "Please select a maintenance category."
        );

        addErrorCss("maintenanceCategory");
        return;
    }

    removeErrorCss("maintenanceCategory");


    const issueDate =
        document
            .getElementById("issueDate")
            .value;

    if(!issueDate){

        errorPopUp(
            "Please enter a valid issue date."
        );

        addErrorCss("issueDate");
        return;
    }

    removeErrorCss("issueDate");


    const supportTicket =
        document
            .getElementById("supportTicket")
            .value
            .trim();


    const repairCost =
        parseFloat(
            document
                .getElementById("repairCost")
                .value
        ) || 0;

    if(repairCost < 0){

        errorPopUp(
            "Repair cost cannot be negative."
        );

        addErrorCss("repairCost");
        return;
    }

    removeErrorCss("repairCost");


    const repairInvoice =
        document
            .getElementById("repairInvoice")
            .value
            .trim();


    const technicianNotes =
        document
            .getElementById("technicianNotes")
            .value
            .trim();


    const maintenancePriorityId =
        Number(
            document
                .getElementById(
                    "maintenancePriority"
                )
                .value
        );

    if(!maintenancePriorityId){

        errorPopUp(
            "Please select a maintenance priority."
        );

        addErrorCss("maintenancePriority");
        return;
    }

    removeErrorCss("maintenancePriority");


    const maintenanceStatusId =
        Number(
            document
                .getElementById(
                    "maintenanceStatus"
                )
                .value
        );

    if(!maintenanceStatusId){

        errorPopUp(
            "Please select a maintenance status."
        );

        addErrorCss("maintenanceStatus");
        return;
    }

    removeErrorCss("maintenanceStatus");


    const { error } = await supabaseClient
        .from("maintenance")
        .update({
            assetId,
            issueDescription,
            maintenanceCategoryId,
            issueDate,
            supportTicket,
            repairCost,
            repairInvoice,
            technicianNotes,
            maintenancePriorityId,
            maintenanceStatusId
        })
        .eq(
            "maintenanceId",
            maintenanceId
        );


    if(error){

        console.log(error);

        if(error.code === "42501"){

            errorPopUp(
                "Access denied. Your account does not have permission to update maintenance orders."
            );

        }else{

            errorPopUp(
                error.message ||
                "The maintenance order could not be updated."
            );
        }

        return;
    }


    successPopUp(
        "Maintenance order updated."
    );

    closeViewMaintenance();

}


/*
-------------
DELETE
-------------
*/


async function deleteMaintenance(
    maintenanceId
){

    if(!await isTechnician()){

        errorPopUp(
            "Access denied. Your account cannot delete maintenance orders."
        );

        return;
    }


    const result =
        await confirmPopUp(
            "Are you sure you want to delete it?"
        );


    if(!result.isConfirmed){

        return;
    }


    const { error } = await supabaseClient
        .from("maintenance")
        .delete()
        .eq(
            "maintenanceId",
            maintenanceId
        );


    if(error){

        console.log(error);

        if(error.code === "42501"){

            errorPopUp(
                "Access denied. Your account does not have permission to delete maintenance orders."
            );

        }else{

            errorPopUp(
                error.message ||
                "The maintenance order could not be deleted."
            );
        }

        return;
    }


    successPopUp(
        "Maintenance order deleted."
    );

    await renderMaintenance();

}