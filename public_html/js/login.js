async function signInWithEmail(){
    
    const userEmail = document.getElementById('email').value;
    const userPassword = document.getElementById('password').value;
    
    const{data,error} = await supabaseClient.auth.signInWithPassword({
        email:userEmail,
        password: userPassword
    });
    if(error){
        console.log(error);
        console.log("Erro na autenticacao");
        errorPopUp("Invalid e-mail or password.");
    } else{
        console.log("Usuario autenticado");
        successPopUp("Welcome");
        await initApplication();
    }
    
};

//fazer sign out

async function signOut(){

    const { error } = await supabaseClient.auth.signOut();

    if(error){
        console.log(error);
        console.log("Erro no sign out");
        return;
    }

    await initApplication();

}



