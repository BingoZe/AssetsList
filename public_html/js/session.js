/* session.js
│
├── Existe sessão?
├── Obter utilizador atual
├── Verificar permissões
├── Aplicar RBAC visual
├── Proteger rotas
└── Redirecionamentos
*/

let currentUser = null;

async function getSession() {

    const { data, error } =
        await supabaseClient.auth.getSession();

    if (error) {
        console.log(error);
        return null;
    }

    return data.session;
}

async function getCurrentUser() {

    if (currentUser) {
        return currentUser;
    }

    const session = await getSession();

    if (!session) {
        return null;
    }

    const { data, error } = await supabaseClient
        .from("users")
        .select(`
            userId,
            authUserId,
            firstName,
            lastName,
            userRoleId,
            userTypeId
        `)
        .eq("authUserId", session.user.id)
        .single();

    if (error) {
        console.log(error);
        return null;
    }

    currentUser = data;

    return currentUser;
}

async function isTechnician() {

    const user = await getCurrentUser();

    return user?.userTypeId === 1;
}

async function isAuditor() {

    const user = await getCurrentUser();

    return user?.userTypeId === 3;
}

async function applyNavigationPermissions(){

    if(!await isAuditor()){
        return;
    }

    document
        .getElementById("navUsers")
        ?.remove();

    document
        .getElementById("navImport")
        ?.remove();

    document
        .getElementById("navSettings")
        ?.remove();

}