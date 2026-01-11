from azure.cosmos import CosmosClient, PartitionKey
import uuid
from datetime import datetime
import os

URL="https://drishti-x.documents.azure.com:443/"
KEY=os.getenv("COSMOS_CONNECTION_STRING")
USERS_CONTAINER_NAME="Users"
HISTORY_CONTAINER_NAME="PatientHistory"

try:
    client=CosmosClient(URL,credential=KEY)
    database=client.create_database_if_not_exists(id=DATABASE_NAME)

    user_container=database.create_container_if_not_exists(
        id=USERS_CONTAINER_NAME,
        partition_key=PartitionKey(path="/email"),
    )

    history_container=database.create_container_if_not_exists(
        id=HISTORY_CONTAINER_NAME,
        partition_key=PartitionKey(path="/user_id"),
    )

    print(f"Successfully connected to Azure Cosmos DB: {DATABASE_NAME}")

except Exception as e:
    print(f"Database Connection Failed: {e}")

def create_user(user_data):
    try:
        user_container.create_item(body=user_data)
        return True
    except Exception as e:
        print(f"Error creating user: {e}")
        return False

def get_user_by_email(email):
    query="SELECT * FROM c WHERE c.email=@email"
    params=[{"name":"@email","value":email}]

    items=list(user_container.query_items(
        query=query,
        parameters=params,
        enable_cross_partition_query=True
    ))

    return items[0] if items else None

def save_scan_record(user_id,scan_data):
    try:
        record={
            "id":str(uuid.uuid4()),
            "user_id":user_id,
            "date":datetime.now().isoformat(),
            "file_name":scan_data.get("file_name","Unknown Scan"),
            "file_url":scan_data.get("file_url",""),
            "condition":scan_data.get("condition","Unknown"),
            "confidence":scan_data.get("confidence","0%"),
            "severity":scan_data.get("severity","Low"),
            "status":"Analyzed",
            "specialist":scan_data.get("specialist","General"),
            "visual_finding":scan_data.get("visual_finding",None),
            "radiology_report":scan_data.get("radiology_report","")
        }

        history_container.create_item(body=record)
        print(f"Scan saved for user: {user_id}")
        return record
    except Exception as e:
        print(f"Error saving scan record: {e}")
        return None

def get_patient_history(user_id):
    try:
        query="SELECT * FROM c WHERE c.user_id=@user_id ORDER BY c.date DESC"
        params=[{"name":"@user_id","value":user_id}]

        items=list(history_container.query_items(
            query=query,
            parameters=params,
            enable_cross_partition_query=False
        ))
        return items
    except Exception as e:
        print(f"Error fetching history: {e}")
        return []

def delete_scan_record(user_id,scan_id):
    if not history_container:
        print("Database not connected.")
        return False

    try:
        history_container.delete_item(item=scan_id,partition_key=user_id)
        print(f"Deleted scan {scan_id} for user {user_id}")
        return True
    except Exception as e:
        print(f"Error deleting scan: {e}")
        return False
