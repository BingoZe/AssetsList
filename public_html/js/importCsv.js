const TEMPLATE_URL = "https://shorturl.at/fN41v";
const INSTRUCTIONS_URL = "https://shorturl.at/1Ghxr";

const REQUIRED_HEADERS = [
  "assetName",
  "serviceTag"
];

const DEFAULT_SPECS_ID = 2;
const DEFAULT_ASSET_TYPE_ID = 16;
const DEFAULT_USER_ID = 28;
const DEFAULT_ASSET_STATUS_ID = 7;
const DEFAULT_ASSET_LOCATION_ID = 6;
const DEFAULT_SETTINGS_ID = 1;

/*

--------------------------------
CSV IMPORT
--------------------------------
*/

function loadCsv() {

    const importButton =
        document.getElementById("importFile");

    const fileInput =
        document.getElementById("fileInput");

    if (!importButton || !fileInput) {
        return;
    }

    importButton.addEventListener("click", () => {

        const file = fileInput.files[0];

        if (!file) {
            errorPopUp("No file selected.");
            return;
        }

        if (!file.name.toLowerCase().endsWith(".csv")) {
            errorPopUp("Please select a valid CSV file.");
            return;
        }

        importButton.disabled = true;

        Papa.parse(file, {
            header: true,
            delimiter: ",",
            skipEmptyLines: true,
            transformHeader: header => header.trim(),

            async complete(results) {
                    console.log(results.data);
                    console.log(results.meta);
                    console.log(results.errors);
                try {

                    if (results.errors.length > 0) {
                        console.table(results.errors);

                        errorPopUp(
                            "The CSV could not be parsed. Check the console for details."
                        );

                        return;
                    }

                    const headerErrors =
                        validateHeaders(results.meta.fields || []);

                    if (headerErrors.length > 0) {
                        console.table(headerErrors);
                        errorPopUp(headerErrors.join("\n"));
                        return;
                    }

                    console.table(results.data);

                    await importAssets(results.data);

                } catch (error) {

                    console.error("Import error:", error);

                    errorPopUp(
                        error.message || "Import failed."
                    );

                } finally {

                    importButton.disabled = false;

                }
            },

            error(error) {

                console.error("Papa Parse error:", error);

                errorPopUp(
                    error.message || "The CSV file could not be read."
                );

                importButton.disabled = false;
            }
        });
    });
}

/*
--------------------------------
HEADER VALIDATION
--------------------------------
*/

function validateHeaders(headers) {

    const errors = [];

    for (const requiredHeader of REQUIRED_HEADERS) {

        if (!headers.includes(requiredHeader)) {
            errors.push(
                `Missing required column: ${requiredHeader}`
            );
        }
    }

    return errors;
}

/*
--------------------------------
ASSET IMPORT
--------------------------------
*/

async function importAssets(csvContent) {

    if (!Array.isArray(csvContent) || csvContent.length === 0) {
        errorPopUp("No records found.");
        return;
    }

    const validationErrors =
        await validateImport(csvContent);

    if (validationErrors.length > 0) {

        console.table(validationErrors);

        const displayedErrors =
            validationErrors.slice(0, 5);

        const remainingErrors =
            validationErrors.length - displayedErrors.length;

        let message = displayedErrors.join("\n");

        if (remainingErrors > 0) {
            message +=
                `\n\n${remainingErrors} additional error(s). Check the console for details.`;
        }

        errorPopUp(message);
        return;
    }

    const assets = csvContent.map(row => {

        const acquisitionDate =
        cleanText(row.acquisitionDate)||null;

        return {

         assetName:
         cleanText(row.assetName),

         serviceTag:
         cleanText(row.serviceTag),

         specsId:
         DEFAULT_SPECS_ID,

         assetTypeId:
         DEFAULT_ASSET_TYPE_ID,

         assetStatusId:
         DEFAULT_ASSET_STATUS_ID,

         assetLocationId:
         DEFAULT_ASSET_LOCATION_ID,

         notes:
         cleanText(row.notes),

         warrantyDetails:
         cleanText(row.warrantyDetails),

         warrantyExpiryDate:
         cleanText(row.warrantyExpiryDate) || null,

         acquisitionDate,

         acquisitionYear:
         getYear(acquisitionDate),

         acquisitionValue:
         toNumber(row.acquisitionValue, 0),

         usefulLife: 0,

         depreciation: 0,

         netValue: 0,

         purchaseInvoice: "",

         warrantyDocs: "",

         userId:
         DEFAULT_USER_ID,

         settingsId:
         DEFAULT_SETTINGS_ID
        };
   });

    const { error } =
        await supabaseClient
            .from("assets")
            .insert(assets);

    if (error) {

        console.error("Supabase insert error:", error);

        errorPopUp(
            error.details ||
            error.message ||
            "The assets could not be imported."
        );

        return;
    }

    successPopUp(
        `${assets.length} asset(s) imported successfully.`
    );

    const fileInput =
        document.getElementById("fileInput");

    if (fileInput) {
        fileInput.value = "";
    }

    
}

/*
--------------------------------
IMPORT VALIDATION
--------------------------------
*/

async function validateImport(csvContent) {

    const errors = [];
    const csvServiceTags = new Map();

    const references =
        await getImportReferences();

    csvContent.forEach((row, index) => {

        const rowNumber = index + 2;

        const assetName =
            cleanText(row.assetName);

        const serviceTag =
            cleanText(row.serviceTag);

        const acquisitionDate =
            cleanText(row.acquisitionDate);

        const warrantyExpiryDate =
            cleanText(row.warrantyExpiryDate);

        /*
        Required text fields
        */

        if (!assetName) {
            errors.push(
                `Row ${rowNumber}: Asset Name is required.`
            );
        }

        if (!serviceTag) {
            errors.push(
                `Row ${rowNumber}: Service Tag is required.`
            );
        }



        /*
        Duplicate Service Tags
        */

        if (serviceTag) {

            const normalisedServiceTag =
                serviceTag.toLowerCase();

            if (
                csvServiceTags.has(normalisedServiceTag)
            ) {

                const originalRow =
                    csvServiceTags.get(normalisedServiceTag);

                errors.push(
                    `Row ${rowNumber}: Service Tag "${serviceTag}" is duplicated in the CSV. First found on row ${originalRow}.`
                );

            } else {

                csvServiceTags.set(
                    normalisedServiceTag,
                    rowNumber
                );

            }

            if (
                references.existingServiceTags.has(
                    normalisedServiceTag
                )
            ) {

                errors.push(
                    `Row ${rowNumber}: Service Tag "${serviceTag}" already exists in the database.`
                );
            }
        }

       
        if (
            warrantyExpiryDate &&
            !isValidIsoDate(warrantyExpiryDate)
        ) {

            errors.push(
                `Row ${rowNumber}: Warranty Expiry Date must use YYYY-MM-DD format.`
            );
        }

        if (
            isValidIsoDate(acquisitionDate) &&
            isValidIsoDate(warrantyExpiryDate) &&
            warrantyExpiryDate < acquisitionDate
        ) {

            errors.push(
                `Row ${rowNumber}: Warranty Expiry Date cannot be before Acquisition Date.`
            );
        }

        /*
        Numeric field validation
        */

        validateNonNegativeNumber(
            row.acquisitionValue,
            "Acquisition Value",
            rowNumber,
            errors
        );

    
      
    });

    return errors;
}

/*
--------------------------------
DATABASE REFERENCES
--------------------------------
*/

async function getImportReferences() {

    const { data, error } =
    await supabaseClient
    .from("assets")
    .select("serviceTag");

    if (error) {
     throw new Error(
      error.details ||
      error.message ||
      "The database references could not be loaded."
     );
    }

    return {
     existingServiceTags: new Set(
      data
      .map(asset =>
       cleanText(asset.serviceTag).toLowerCase()
      )
      .filter(Boolean)
     )
    };
}

/*
--------------------------------
VALIDATION HELPERS
--------------------------------
*/


function validateNonNegativeNumber(
    value,
    fieldName,
    rowNumber,
    errors
) {

    const cleanedValue = cleanText(value);

    if (!cleanedValue) {
        return;
    }

    const numericValue = Number(cleanedValue);

    if (
        !Number.isFinite(numericValue) ||
        numericValue < 0
    ) {

        errors.push(
            `Row ${rowNumber}: ${fieldName} must be a non-negative number.`
        );
    }
}

function isValidIsoDate(value) {

    const cleanedValue = cleanText(value);

    if (!cleanedValue) {
        return false;
    }

    const match =
        /^(\d{4})-(\d{2})-(\d{2})$/.exec(
            cleanedValue
        );

    if (!match) {
        return false;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const date =
        new Date(
            Date.UTC(year, month - 1, day)
        );

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

function getYear(dateValue) {

    if (!isValidIsoDate(dateValue)) {
        return null;
    }

    return Number(
        dateValue.substring(0, 4)
    );
}

function cleanText(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "";
    }

    return String(value).trim();
}

function toNumber(value, defaultValue = 0) {

    const cleanedValue = cleanText(value);

    if (!cleanedValue) {
        return defaultValue;
    }

    const numericValue = Number(cleanedValue);

    return Number.isFinite(numericValue)
        ? numericValue
        : defaultValue;
}



/*
--------------------------------
DOWNLOADS
--------------------------------
*/

function getTemplate() {

    const downloadTemplate =
        document.getElementById(
            "downloadTemplate"
        );

    if (!downloadTemplate) {
        return;
    }

    downloadTemplate.addEventListener(
        "click",
        () => {
            openDownload(
                TEMPLATE_URL,
                "DwemerWorks Asset Import Template.csv"
            );
        }
    );
}

function getInstructions() {

    const downloadInstructions =
        document.getElementById(
            "downloadInstructions"
        );

    if (!downloadInstructions) {
        return;
    }

    downloadInstructions.addEventListener(
        "click",
        () => {
            window.open(
                INSTRUCTIONS_URL,
                "_blank",
                "noopener,noreferrer"
            );
        }
    );
}

function openDownload(url, fileName) {

    const link =
        document.createElement("a");

    link.href = url;
    link.download = fileName;
    link.rel = "noopener noreferrer";

    document.body.appendChild(link);
    link.click();
    link.remove();
}