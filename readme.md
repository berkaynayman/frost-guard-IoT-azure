# ❄️ FrostGuard - Cold Chain Monitoring System

**FrostGuard** is an end-to-end IoT solution designed to monitor the temperature and humidity of refrigerated trucks in real-time. It ensures the integrity of the cold chain by alerting logistics managers when critical thresholds are breached.

> **Project Status:** 🟢 Completed & Deployed to Azure Cloud.

---

## 🚀 Live Demo

You can access the live Backend API deployed on Azure App Service here:

🔗 **API Endpoint:** [https://frostguard-api-berkay-ejgycacnbfgye8dw.ukwest-01.azurewebsites.net/api/status](https://frostguard-api-berkay-ejgycacnbfgye8dw.ukwest-01.azurewebsites.net/api/status)

*(Returns the latest telemetry data and last 10 records in JSON format)*

---

## 🏗️ System Architecture (C4 Model)

The system is built using a Cloud-Native architecture on Microsoft Azure.

![System Architecture](c4-model.png)
*(Figure 1: C4 Container Diagram showing data flow from device to cloud)*

### Data Flow:
1.  **IoT Simulator (Python):** Simulates a truck sensor sending temperature/humidity data via MQTT/HTTPS.
2.  **Azure IoT Hub:** Ingests telemetry messages securely from the device.
3.  **Azure Blob Storage:** Routes and stores the raw data as JSON files for audit trails.
4.  **Backend API (Node.js):** Reads the latest data from storage, applies business logic (Alerts), and serves it to the client.

---

## 🛠️ Tech Stack

* **IoT Device:** Python (Azure IoT Device SDK)
* **Cloud Ingestion:** Azure IoT Hub (PaaS)
* **Storage:** Azure Blob Storage (JSON)
* **Backend:** Node.js & Express.js
* **Hosting:** Azure App Service (Linux / Free Tier)
* **Testing:** Postman

---

## 📂 Project Structure

```bash
FrostGuard/
├── simulator.py          # Python script simulating the IoT Device
├── backend.js            # Node.js REST API Server
├── package.json          # Node.js dependencies
├── requirements.txt      # Python dependencies
├── FrostGuard_Postman... # Postman collection for testing
└── README.md             # Project documentation