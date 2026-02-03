import os
import pickle
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
import sys
import traceback

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, 'public', 'model', 'bot_detector_brain.pkl')

print(f"Current Working Diretory: {os.getcwd()}")
print(f"Script Location: {os.path.abspath(__file__)}")
print(f"Calculated BASE_DIR: {BASE_DIR}")
print(f"Calculated MODEL_PATH: {MODEL_PATH}")

try:
    if not os.path.exists(MODEL_PATH):
        print(f"[ERROR] Model file not found at: {MODEL_PATH}")
    else:
        print(f"Model file exists. Size: {os.path.getsize(MODEL_PATH)} bytes")
        print(f"Loading model...")
        with open(MODEL_PATH, 'rb') as f:
            model = pickle.load(f)
        print("Model loaded successfully!")
        print(f"Model type: {type(model)}")
except Exception as e:
    traceback.print_exc()
    print(f"[ERROR] Failed to load model: {e}")
