require("dotenv").config();  //Loads env variables

const express = require("express");  //init web app
const { CosmosClient } = require("@azure/cosmos");

const app = express();
const PORT = process.env.PORT || 3000;

const client = new CosmosClient({  //init cosmos client
    endpoint: process.env.COSMOS_ENDPOINT,
    key: process.env.COSMOS_KEY
});

const container = client
    .database(process.env.COSMOS_DATABASE)
    .container(process.env.COSMOS_CONTAINER);

    
app.use(express.static("public"));

app.get("/api/latest", async (req, res) => {
    try {
        const locations = ["dows-lake", "fifth-avenue", "nac"];
        const results = [];

        for (const location of locations) {
            const query = {
                query: `
                    SELECT TOP 1 * FROM c
                    WHERE c.location = @location
                    ORDER BY c.timestamp DESC
                `,
                parameters: [
                    { name: "@location", value: location }
                ]
            };

            const { resources } = await container.items
                .query(query, { partitionKey: location })
                .fetchAll();

            if (resources.length > 0) {
                results.push(resources[0]);
            }
        }

        res.json(results);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Failed to retrieve sensor data"
        });
    }
});

app.get("/api/history", async (req, res) => {
    try {
        const oneHourAgo = new Date(
            Date.now() - 60 * 60 * 1000
        ).toISOString();

        const query = {
            query: `
                SELECT * FROM c
                WHERE c.timestamp >= @startTime
                ORDER BY c.timestamp ASC
            `,
            parameters: [
                { name: "@startTime", value: oneHourAgo }
            ]
        };

        const { resources } = await container.items
            .query(query)
            .fetchAll();

        res.json(resources);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Failed to retrieve historical data"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});