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