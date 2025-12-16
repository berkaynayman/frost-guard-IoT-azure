import os
import time
import json
import random
from azure.iot.device import IoTHubDeviceClient, Message
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Environment variables
CONNECTION_STRING = os.getenv('IOT_HUB_CONNECTION_STRING')
DEVICE_ID = os.getenv('DEVICE_ID', 'Truck-001')

def get_telemetry():
    # Generate random data (Simulation)
    temp = -5 + (random.random() * 10) # Temperature between -5 and +5
    humidity = 40 + (random.random() * 20)
    
    data = {
        "deviceId": DEVICE_ID,
        "temperature": round(temp, 2),
        "humidity": round(humidity, 2),
        "location": {
            "lat": 41.0082,
            "lon": 28.9784
        },
        "status": "Normal" if temp < 0 else "WARNING"
    }
    return json.dumps(data)

def message_listener(client):
    # Function that listens to messages from the cloud
    print("Waiting for messages from cloud...")
    while True:
        message = client.receive_message() # Blocking call
        print(f"\n>>> MESSAGE FROM CLOUD: {message.data.decode('utf-8')}")
        print(">>> Taking action: Cooling fan activated!\n")

def main():
    print("IoT Simulator (Truck) Starting...")
    
    # Create client
    client = IoTHubDeviceClient.create_from_connection_string(CONNECTION_STRING)
    client.connect()
    
    print("Connection successful! Data transmission starting (Press CTRL+C to exit)")

    try:
        # We're not doing message listening in a separate thread for simplicity, 
        # but in real scenarios threading would be used. 
        # Here we'll simply send data and check for messages in between.
        
        while True:
            # 1. Prepare and send data
            telemetry = get_telemetry()
            msg = Message(telemetry)
            
            print(f"Sending: {telemetry}")
            client.send_message(msg)
            
            # 2. Wait (5 seconds)
            time.sleep(5)
            
    except KeyboardInterrupt:
        print("Simulation stopped.")
    finally:
        client.disconnect()

if __name__ == "__main__":
    main()