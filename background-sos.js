
const { BackgroundGeolocation } =
    await import("@gachlab/capacitor-background-geolocation");

const bg = BackgroundGeolocation();

let trackingSession = null;
let locationSubscription = null;
let sosActive = false;

// Replace this URL after we create your SMS backend.
const BACKEND_URL = "";

async function startLumeTracking() {
    if (sosActive) return;

    try {
        const foreground =
            await bg.permissions.request();

        if (foreground !== "granted") {
            throw new Error("Location permission not granted.");
        }

        const background =
            await bg.permissions.requestBackground();

        if (background !== "granted") {
            throw new Error("Background location permission not granted.");
        }

        await bg.permissions.requestNotifications();

        await bg.configure({
            location: {
                accuracy: "high",
                interval: 30000,
                fastestInterval: 30000,
                distanceFilter: 0
            },
            notification: {
                channel: "lume-emergency",
                title: "Lumé SOS Active",
                text: "Sharing your emergency location",
                foreground: true
            },
            survival: {
                stopOnTerminate: false,
                startOnBoot: false
            }
        });

        sosActive = true;

        locationSubscription = bg.locations.on(
            async (location) => {
                if (!sosActive) return;

                const mapsLink =
                    `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;

                console.log("Lumé location:", mapsLink);

                // Send updates only after a real backend is configured.
                if (BACKEND_URL) {
                    try {
                        const response = await fetch(
                            BACKEND_URL + "/location",
                            {
                                method: "POST",
                                headers: {
                                    "Content-Type": "application/json"
                                },
                                body: JSON.stringify({
                                    latitude: location.latitude,
                                    longitude: location.longitude,
                                    timestamp: new Date().toISOString()
                                })
                            }
                        );

                        if (!response.ok) {
                            throw new Error("Location upload failed.");
                        }
                    } catch (error) {
                        console.error(
                            "Location upload failed:",
                            error
                        );
                    }
                }
            }
        );

        trackingSession = await bg.tracking.start();

        console.log("Lumé background tracking started.");

        return true;

    } catch (error) {
        sosActive = false;

        console.error("Lumé tracking error:", error);

        alert("Could not start emergency tracking: " + error.message);

        return false;
    }
}

async function stopLumeTracking() {
    sosActive = false;

    try {
        if (trackingSession) {
            await trackingSession.stop();
            trackingSession = null;
        } else {
            await bg.tracking.stop();
        }

        if (locationSubscription) {
            locationSubscription.remove();
            locationSubscription = null;
        }

        console.log("Lumé tracking stopped.");

    } catch (error) {
        console.error("Could not stop tracking:", error);
    }
}

window.startLumeTracking = startLumeTracking;
window.stopLumeTracking = stopLumeTracking;
