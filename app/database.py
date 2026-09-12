import os
import logging
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

_client = None
_fallback_links = []

class FallbackCollection:
    def __init__(self, data_list):
        self.data = data_list

    def find_one(self, filter_dict):
        if "$or" in filter_dict:
            or_conditions = filter_dict["$or"]
            for doc in self.data:
                for cond in or_conditions:
                    match = True
                    for k, v in cond.items():
                        if doc.get(k) != v:
                            match = False
                            break
                    if match:
                        return doc
            return None
        
        for doc in self.data:
            match = True
            for k, v in filter_dict.items():
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                return doc
        return None

    def insert_one(self, doc):
        self.data.append(doc)
        return doc

class FallbackDB:
    def __init__(self):
        self.collections = {
            "links": FallbackCollection(_fallback_links)
        }

    def __getitem__(self, name):
        if name not in self.collections:
            self.collections[name] = FallbackCollection([])
        return self.collections[name]

_fallback_db = FallbackDB()

def get_db():
    global _client
    mongo_uri = os.getenv("MONGO_URI")
    
    if mongo_uri:
        try:
            if _client is None:
                _client = MongoClient(mongo_uri, serverSelectionTimeoutMS=2000, connectTimeoutMS=2000)
            
            # Ping database to confirm connection
            _client.admin.command('ping')
            
            default_db = _client.get_default_database()
            if default_db is not None and default_db.name:
                return default_db
            return _client["tinyurl"]
        except Exception as e:
            logging.warning(f"MongoDB connection failed: {e}. Using fallback database.")
            return _fallback_db
            
    return _fallback_db


