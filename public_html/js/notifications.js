let notificationInitialized = false;

const NOTIFICATION_THRESHOLD = 30;
const MAX_NOTIFICATIONS = 5;

/* NOTIFICATION POPUP */
function notificationPopUp() {

    if (notificationInitialized) {
        return;
    }

    notificationInitialized = true;

    document.addEventListener("click", (event) => {

        const notificationButton =
            event.target.closest("#notification");

        const container =
            document.getElementById(
                "notificationContainer"
            );

        if (!container) {
            return;
        }

        if (notificationButton) {

            container.style.display =
                container.style.display === "block"
                    ? "none"
                    : "block";

            return;
        }

        if (
            !event.target.closest(
                "#notificationContainer"
            )
        ) {
            container.style.display = "none";
        }

    });

}

/* RENDER NOTIFICATIONS */
async function renderNotifications() {

    const notificationMenu =
        document.querySelector(
            ".notificationMenu"
        );

    if (!notificationMenu) {
        return;
    }

    try {

        const assets =
            await getAssets();

        if (!assets?.length) {

            notificationMenu.innerHTML =
                `
                <div class="notificationItem">
                    No notifications found.
                </div>
                `;

            return;
        }

        const currentDate =
            new Date();

        const notifications =
            assets
                .filter(asset => {

                    if (
                        !asset.warrantyExpiryDate
                    ) {
                        return false;
                    }

                    const expiryDate =
                        new Date(
                            asset.warrantyExpiryDate
                        );

                    const daysRemaining =
                        Math.ceil(
                            (expiryDate - currentDate) /
                            (1000 * 60 * 60 * 24)
                        );

                    return (
                        daysRemaining > 0 &&
                        daysRemaining <=
                            NOTIFICATION_THRESHOLD
                    );

                })
                .sort((a, b) =>
                    new Date(
                        a.warrantyExpiryDate
                    ) -
                    new Date(
                        b.warrantyExpiryDate
                    )
                );

        notificationMenu.innerHTML = "";

        if (!notifications.length) {

            notificationMenu.innerHTML =
                `
                <div class="notificationItem">
                    No warranties expiring in the next
                    ${NOTIFICATION_THRESHOLD} days.
                </div>
                `;

            return;
        }

        const visibleNotifications =
            notifications.slice(
                0,
                MAX_NOTIFICATIONS
            );

        visibleNotifications.forEach(
            asset => {

                const expiryDate =
                    new Date(
                        asset.warrantyExpiryDate
                    );

                const daysRemaining =
                    Math.ceil(
                        (expiryDate - currentDate) /
                        (1000 * 60 * 60 * 24)
                    );

                notificationMenu
                    .insertAdjacentHTML(
                        "beforeend",
                        `
                        <div class="notificationItem">

                            <i class="fa-solid fa-triangle-exclamation"></i>

                            <div class="notificationInfo">

                                <strong>
                                    ${asset.assetName}
                                </strong>

                                <small>
                                    Warranty expires in
                                    ${daysRemaining}
                                    day${
                                        daysRemaining > 1
                                            ? "s"
                                            : ""
                                    }
                                </small>

                            </div>

                        </div>
                        `
                    );

            }
        );

        const remaining =
            notifications.length -
            MAX_NOTIFICATIONS;

        if (remaining > 0) {

            notificationMenu
                .insertAdjacentHTML(
                    "beforeend",
                    `
                    <div class="notificationSeeMore">
                        +${remaining}
                        more notification${
                            remaining > 1
                                ? "s"
                                : ""
                        }
                    </div>
                    `
                );

        }

    } catch (error) {

        console.error(
            "Render Notification Error:",
            error
        );

    }

}

/* INIT NOTIFICATIONS */
async function initNotifications() {

    notificationPopUp();

    await renderNotifications();

}