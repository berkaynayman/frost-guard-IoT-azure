require('dotenv').config();
const express = require('express');
const { BlobServiceClient } = require('@azure/storage-blob');

const app = express();
const port = process.env.PORT || 3000;

// Environment variables
const AZURE_STORAGE_CONNECTION_STRING = process.env.AZURE_STORAGE_CONNECTION_STRING;
const CONTAINER_NAME = process.env.CONTAINER_NAME || "telemetry-data";

async function getLatestData() {
    try {
        // Connect to storage
        const blobServiceClient = BlobServiceClient.fromConnectionString(AZURE_STORAGE_CONNECTION_STRING);
        const containerClient = blobServiceClient.getContainerClient(CONTAINER_NAME);

        // List files in container and find the latest one
        let latestBlob = null;
        for await (const blob of containerClient.listBlobsFlat()) {
            if (!latestBlob || blob.properties.lastModified > latestBlob.properties.lastModified) {
                latestBlob = blob;
            }
        }

        if (!latestBlob) return null;

        // Download the latest file
        const blockBlobClient = containerClient.getBlockBlobClient(latestBlob.name);
        const downloadBlockBlobResponse = await blockBlobClient.download(0);
        
        // Read data (Convert stream to string)
        const downloaded = await streamToBuffer(downloadBlockBlobResponse.readableStreamBody);
        const fileContent = downloaded.toString();

        // Get JSON data from the last line of the file (sometimes there can be multiple lines)
        const lines = fileContent.trim().split('\n');

        const last10Lines = lines.slice(-10);

        const historyData = last10Lines.map(line => {
            try {
                return JSON.parse(line);
            } catch (e) {
                return null;
            }
        }).filter(item => item !== null);

        return historyData;

        //const lastLine = lines[lines.length - 1];
        //return JSON.parse(lastLine);

    } catch (error) {
        console.error("Error:", error.message);
        return null;
    }
}

// Helper Function: Converts Stream to Buffer
async function streamToBuffer(readableStream) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        readableStream.on("data", (data) => {
            chunks.push(data instanceof Buffer ? data : Buffer.from(data));
        });
        readableStream.on("end", () => {
            resolve(Buffer.concat(chunks));
        });
        readableStream.on("error", reject);
    });
}

// REST API Endpoint
app.get('/api/status', async (req, res) => {
    const dataList = await getLatestData();

    if (!dataList || dataList.length === 0) {
        return res.status(404).json({ error: "No data available yet." });
    }

    // Get the latest data (last item in the list) for current status
    const latest = dataList[dataList.length - 1];

    // Business Logic (Trigger alarm based on latest data)
    const currentTemp = latest.temperature || 0;
    let isAlert = false;
    let statusMsg = "Temperature is normal.";

    if (currentTemp > -18) {
        isAlert = true;
        statusMsg = "WARNING: Cold chain break risk!";
    }

    // JSON Response (Send both current status and history)
    res.json({
        current_status: {
            truck_id: latest.deviceId,
            temperature: currentTemp,
            alert: isAlert,
            message: statusMsg
        },
        history: dataList // We provide the last 10 data points here as a list
    });
});

app.listen(port, () => {
    console.log(`Node.js Backend running: http://localhost:${port}`);
    console.log(`To test in browser: http://localhost:${port}/api/status`);
});