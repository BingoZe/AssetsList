async function uploadFile(
    assetId,
    file,
    documentType
) {

    console.log("Upload iniciado");

    const extension =
        file.name.split(".").pop().toLowerCase();

    const filePath =
        `${assetId}/${documentType}.${extension}`;

    console.log("Path:", filePath);

    const result =
        await supabaseClient.storage
            .from("assetFiles")
            .upload(
                filePath,
                file,
                {
                    upsert: true,
                    contentType: file.type
                }
            );

    console.log(result);

    if (result.error) {
        throw result.error;
    }

    return filePath;
}


async function uploadAssetFiles(
    assetId,
    invoiceFile,
    warrantyFile
) {

    try {

        let purchaseInvoice = null;
        let warrantyDocs = null;

        if (invoiceFile) {

            purchaseInvoice =
                await uploadFile(
                    assetId,
                    invoiceFile,
                    "invoice"
                );
        }

        if (warrantyFile) {

            warrantyDocs =
                await uploadFile(
                    assetId,
                    warrantyFile,
                    "warranty"
                );
        }

        return {
            success: true,
            purchaseInvoice,
            warrantyDocs
        };

    } catch (error) {

        console.error(
            "Document upload error:",
            error
        );

        return {
            success: false,
            error
        };
    }
}