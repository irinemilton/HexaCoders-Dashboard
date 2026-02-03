import pickle
import sys
import os

# Install joblib just in case
try:
    import joblib
except ImportError:
    joblib = None

model_path = r'C:\Users\USER\OneDrive\Desktop\HexaCoders\public\model\bot_detector_brain.pkl'

print(f"Testing load for: {model_path}")

# Method 1: Standard Pickle
try:
    print("\n[1] Trying standard pickle.load...")
    with open(model_path, 'rb') as f:
        model = pickle.load(f)
    print("SUCCESS: Loaded with standard pickle.")
    print(f"Type: {type(model)}")
    sys.exit(0)
except Exception as e:
    print(f"FAILED: {e}")

# Method 2: Latin1 Encoding (Py2 -> Py3)
try:
    print("\n[2] Trying pickle.load with encoding='latin1'...")
    with open(model_path, 'rb') as f:
        model = pickle.load(f, encoding='latin1')
    print("SUCCESS: Loaded with latin1 encoding.")
    print(f"Type: {type(model)}")
    sys.exit(0)
except Exception as e:
    print(f"FAILED: {e}")

# Method 3: Joblib
if joblib:
    try:
        print("\n[3] Trying joblib.load...")
        model = joblib.load(model_path)
        print("SUCCESS: Loaded with joblib.")
        print(f"Type: {type(model)}")
        sys.exit(0)
    except Exception as e:
        print(f"FAILED: {e}")
else:
    print("\n[3] joblib not installed, skipping.")

print("\nALL METHODS FAILED.")
sys.exit(1)
