async function registerAudit(
    action,
    entityType,
    entityId = null,
    description = ""
) {

    try {

        const user =
            await getCurrentUser();

        if (!user) {
            return;
        }

        const { error } =
            await supabaseClient
                .from("auditLog")
                .insert({
                    userId: user.userId,
                    action,
                    entityType,
                    entityId,
                    description
                });

        if (error) {
            throw error;
        }

    } catch (err) {

        console.error(
            "Audit Error:",
            err
        );

    }
}
//get audit logs

async function getAuditLogs(){
     
    try{
        const { data, error } = await supabaseClient
            .from('auditLog')
            .select(`*`);

        if (error) {
            console.log(error);
            errorPopUp(error.details);
            return [];
        }

        return data;
    }
    catch(error){
        console.log(error);
        errorPopUp(error.details);
        return [];
    }
}

//renders audit logs

async function renderAuditLogs() {
  const auditLogs = await getAuditLogs();

  if (!auditLogs) {
    errorPopUp("No logs to be shown");
    return;
  }

  let output = "";

  auditLogs.forEach((log) => {
    
    //formatando o timestamp do log
    const formattedDate = new Date(log.createdat).toLocaleString("en-IE", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    output += `
      <tr>
        <td>ADL-${log.auditId}</td>
        <td>${log.userId}</td>
        <td>${log.action}</td>
        <td>${log.entityType}</td>
        <td>${log.entityId}</td>
        <td>${log.description}</td>
        <td>${formattedDate}</td>
      </tr>
    `;
  });

  document.querySelector(".tableBody").innerHTML = output;
}