const locationNames = {
    "dows-lake": "Dow's Lake",
    "fifth-avenue": "Fifth Avenue",
    "nac": "NAC"
};

async function fetchLatestData() {
    try {
        const response = await fetch("/api/latest");

        if (!response.ok) {
            throw new Error("Failed to fetch sensor data");
        }

        const data = await response.json();

        renderLocationCards(data);
        renderOverallStatus(data);

    } catch (error) {
        console.error(error);
    }
}

function renderLocationCards(data) {
    const container = document.getElementById("location-cards");

    container.innerHTML = "";

    for (const sensor of data) {
        const card = document.createElement("div");

        card.className = "location-card";

        card.innerHTML = `
            <h3>${locationNames[sensor.location]}</h3>

            <span class="status ${sensor.safetyStatus.toLowerCase()}">
                ${sensor.safetyStatus}
            </span>

            <div class="measurement">
                <span>Avg. Ice Thickness</span>
                <strong>${sensor.avgIceThickness.toFixed(2)} cm</strong>
            </div>

            <div class="measurement">
                <span>Avg. Surface Temperature</span>
                <strong>${sensor.avgSurfaceTemp.toFixed(2)} °C</strong>
            </div>

            <div class="measurement">
                <span>Max. Snow Accumulation</span>
                <strong>${sensor.maxSnowAccumulation.toFixed(2)} cm</strong>
            </div>

            <div class="measurement">
                <span>Avg. External Temperature</span>
                <strong>${sensor.avgExternalTemp.toFixed(2)} °C</strong>
            </div>

            <p>Readings: ${sensor.readingCount}</p>

            <small>
                Updated: ${new Date(sensor.timestamp).toLocaleString()}
            </small>
        `;

        container.appendChild(card);
    }
}



function renderOverallStatus(data) {
    const statusElement = document.getElementById("overall-status");

    let overallStatus = "Safe";

    if (data.some(sensor => sensor.safetyStatus === "Unsafe")) {
        overallStatus = "Unsafe";
    } else if (data.length !== 3) {
        overallStatus = "Unknown";
    } else if (data.some(sensor => sensor.safetyStatus === "Caution")) {
        overallStatus = "Caution";
    }

    statusElement.textContent = overallStatus;
    statusElement.className = `status ${overallStatus.toLowerCase()}`;

    document.getElementById("last-updated").textContent =
        `Last refreshed: ${new Date().toLocaleString()}`;
}


async function fetchHistoricalData() {
    try {
        const response = await fetch("/api/history");

        if (!response.ok) {
            throw new Error("Failed to fetch historical data");
        }

        const data = await response.json();

        renderCharts(data);

    } catch (error) {
        console.error(error);
    }
}

let iceChart;
let temperatureChart;

const locationColors = {
    "dows-lake": "#2563eb",
    "fifth-avenue": "#16a34a",
    "nac": "#ea580c"
};

function renderCharts(data) {

    const timestamps = [...new Set(
        data.map(sensor => sensor.timestamp)
    )].sort();

    const labels = timestamps.map(timestamp =>
        new Date(timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        })
    );

    function createDatasets(field) {
        return Object.keys(locationNames).map(location => ({
            label: locationNames[location],
            data: timestamps.map(timestamp => {
                const reading = data.find(sensor =>
                    sensor.location === location &&
                    sensor.timestamp === timestamp
                );

                return reading ? reading[field] : null;
            }),
            borderColor: locationColors[location],
            tension: 0.3
        }));
    }

    if (iceChart) iceChart.destroy();
    if (temperatureChart) temperatureChart.destroy();

    iceChart = new Chart(
        document.getElementById("ice-chart"), {
            type: "line",
            data: {
                labels: labels,
                datasets: createDatasets("avgIceThickness")
            },
            options: {
                scales: {
                    y: {
                        title: {
                            display: true,
                            text: "Thickness (cm)"
                        }
                    }
                }
            }
        }
    );

    temperatureChart = new Chart(
        document.getElementById("temperature-chart"), {
            type: "line",
            data: {
                labels: labels,
                datasets: createDatasets("avgSurfaceTemp")
            },
            options: {
                scales: {
                    y: {
                        title: {
                            display: true,
                            text: "Temperature (°C)"
                        }
                    }
                }
            }
        }
    );
}

async function refreshDashboard() {
    await Promise.all([
        fetchLatestData(),
        fetchHistoricalData()
    ]);
}

// Initial dashboard load
refreshDashboard();

// Refresh every 30 seconds
setInterval(refreshDashboard, 30000);