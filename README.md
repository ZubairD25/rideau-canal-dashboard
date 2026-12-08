# Rideau Canal Skateway - Web Dashboard

## 1. Overview

The web dashboard is for monitoring simulated ice tickness and environmental conditions along the Rideau Canal Skateway.

The dashboard retrieves aggregated sensor data from Azure Cosmos DB and displays current conditions, historical trends and safety classifications for three locations:

- Dow's Lake
- Fifth Avenue
- National Arts Centre (NAC)

The application is deployed to Azure App Service using GitHub Actions for automated deployment.

### Technologies Used

- Node.js
- Express.js
- HTML, CSS and JavaScript
- Azure Cosmos DB
- Azure App Service
- GitHub Actions

---

## 2. Prerequisites

- Node.js 24 LTS
- npm
- An active Azure subscription
- GitHub account for deployment
- code editor (Visual Studio)
- Sensor simulator in a running state
- Azure Stream Analystics in a running state

---

## 3. Installation

Clone the repository:

```bash
git clone https://github.com/ZubairD25/rideau-canal-dashboard.git
cd rideau-canal-dashboard
```

Install the required dependencies:

```bash
npm install
```

---

## 4. Configuration

Clone the repository:

```bash
git clone https://github.com/ZubairD25/rideau-canal-dashboard.git
cd rideau-canal-dashboard
```

Install the required dependencies:

```bash
npm install
```

Start the application:

```bash
npm start
```

Open the following URL in a web browser:

```text
http://localhost:3000
```

---

## 4. Configuration

Create a `.env` file in the root directory with the following environment variables:

```env
COSMOS_ENDPOINT=""
COSMOS_KEY=""
COSMOS_DATABASE="RideauCanalDB"
COSMOS_CONTAINER="SensorAggregations"
```

Retrieve the Cosmos DB endpoint and read-only key from the Azure Portal.

| Environment Variable | Description |
|---------------------|-------------|
| COSMOS_ENDPOINT | Endpoint URL of the Cosmos DB account. |
| COSMOS_KEY | Read-only access key used to authenticate with Cosmos DB. |
| COSMOS_DATABASE | Name of the Cosmos DB database. |
| COSMOS_CONTAINER | Name of the container containing aggregated sensor data. |

---

## 5. API Endpoints

The REST API endpoints allow the frontend to retrieve processed sensor data from Azure Cosmos DB.

| Method | Endpoint | Description |
|----------|----------|-------------|
| GET | `/` | Serves the dashboard interface. |
| GET | `/api/latest` | Retrieves the latest aggregated sensor readings for each location. |
| GET | `/api/history` | Retrieves historical sensor aggregations from the last hour. |

### GET /api/latest

Returns the most recent aggregated sensor document for each monitored location.

Example request:

```bash
curl http://localhost:3000/api/latest
```

Example response (abbreviated):

```json
[
    {
        "location": "dows-lake",
        "timestamp": "2026-12-07T05:50:00.0000000Z",
        "avgIceThickness": 34.52,
        "minIceThickness": 33.12,
        "maxIceThickness": 35.99,
        "avgSurfaceTemp": -5.21,
        "minSurfaceTemp": -6.82,
        "maxSurfaceTemp": -3.13,
        "maxSnowAccumulation": 7.45,
        "avgExternalTemp": -10.32,
        "readingCount": 29,
        "safetyStatus": "Safe"
    }
]
```

### GET /api/history

Returns aggregated sensor readings from the previous hour. These readings are used to generate historical trend charts.

Example request:

```bash
curl http://localhost:3000/api/history
```

Example response (abbreviated):

```json
[
    {
        "location": "dows-lake",
        "timestamp": "2026-12-07T05:50:00.0000000Z",
        "avgIceThickness": 34.52,
        "avgSurfaceTemp": -5.21,
        "safetyStatus": "Safe"
    },
    {
        "location": "dows-lake",
        "timestamp": "2026-12-07T05:55:00.0000000Z",
        "avgIceThickness": 34.71,
        "avgSurfaceTemp": -4.92,
        "safetyStatus": "Safe"
    }
]
```

---

## 6. Deployment to Azure App Service

### Step 1 - Create Azure App Service

Navigate to the Azure Portal and create a new Web App using the following configuration:

| Setting | Value |
|----------|--------|
| Resource Group | RemoteDataFP |
| App Name | rideau-canal-dashboard |
| Publish | Code |
| Runtime Stack | Node.js 24 LTS |
| Operating System | Linux |
| Region | Sweden Central |
| Pricing Plan | Free F1 |
| Basic Authentication | Disabled |

### Step 2 - Configure Environment Variables

Navigate to:

```text
App Service → Settings → Environment variables
```

Add the following application settings:

```text
COSMOS_ENDPOINT
COSMOS_KEY
COSMOS_DATABASE
COSMOS_CONTAINER
```

Enable Azure build automation when deploying a package without installed dependencies:

```text
SCM_DO_BUILD_DURING_DEPLOYMENT=true
```

### Step 3 - Configure the Startup Command

Navigate to the App Service configuration settings and set the startup command to:

```bash
npm start
```

### Step 4 - Configure Continuous Deployment

Navigate to the Deployment Center in Azure App Service.

Select GitHub as the deployment source.

Select the GitHub account and dashboard repository.

Select the main branch.

Configure authentication using OpenID Connect.

Save the configuration.

Azure generates a GitHub Actions workflow in the repository.

### Step 5 - Verify Deployment

1. After the GitHub Actions workflow completes successfully:
2. Navigate to the App Service Overview page.
3. Open the default domain URL.
4. Verify that the dashboard loads successfully.
5. Verify that the API endpoints return data from Cosmos DB.
6. Confirm that the dashboard automatically updates when new aggregations are available.

---

## 7. Dashbaord Features

- Real time updates
- Displays current conditions
- Displays historical trends
- Saftey Status indicators
- Responsive Desgin

---

## 8. Troubleshooting

**npm commands are blocked in PowerShell**

Run:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process
```

or use:

```powershell
npm.cmd
```

**Cannot connect to Cosmos DB**

Verify the endpoint, access key, database name and container name.

**HTTP 503 on Azure App Service**

Check App Service Logs for application startup commands.

**Dashboard displays old readings**

Check that the Python simulator and Stream Analytics job are running.

**Historical charts are empty**

Verify that Cosmos DB contains aggregated documents from the last hour.