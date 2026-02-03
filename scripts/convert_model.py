import pickle
import numpy as np
from skl2onnx import convert_sklearn
from skl2onnx.common.data_types import FloatTensorType
import os
import sys

# Paths
base_dir = r"C:\Users\USER\OneDrive\Desktop\HexaCoders"
model_path = os.path.join(base_dir, "public", "model", "bot_detector_brain.pkl")
output_path = os.path.join(base_dir, "public", "model", "bot_detector.onnx")

print(f"Loading model from {model_path}...")

try:
    with open(model_path, 'rb') as f:
        model = pickle.load(f)
    print("Model loaded successfully.")
    print(f"Model type: {type(model)}")
    
    # Check if fitted
    if hasattr(model, "n_features_in_"):
        print(f"Expected features: {model.n_features_in_}")
    
    # Define input type (4 float features)
    initial_type = [('float_input', FloatTensorType([None, 4]))]

    # Convert
    print("Converting to ONNX...")
    try:
        onnx_model = convert_sklearn(model, initial_types=initial_type)
        print("Conversion successful.")
    except Exception as e:
        print(f"Conversion FAILED: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

    # Save
    with open(output_path, "wb") as f:
        f.write(onnx_model.SerializeToString())

    print(f"Model converted and saved to {output_path}")

except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)
