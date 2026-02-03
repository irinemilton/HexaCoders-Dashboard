import os
import joblib
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
import sys

# Initialize Flask App
app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, 'public', 'model', 'bot_detector_brain.pkl')

# Global Model Variable
model = None

def load_model():
    global model
    try:
        if not os.path.exists(MODEL_PATH):
            print(f"[ERROR] Model file not found at: {MODEL_PATH}")
            return False
            
        print(f"Loading model from: {MODEL_PATH}")
        model = joblib.load(MODEL_PATH)
        print("Model loaded successfully!")
        return True
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"[ERROR] Failed to load model: {e}")
        return False

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "online", "model_loaded": model is not None})

@app.route('/predict', methods=['POST'])
def predict():
    if not model:
        return jsonify({"error": "Model not loaded"}), 503

    try:
        data = request.json
        
        # Extract features expected by the model
        # The user specified 4 features: Followers, Friends, Statuses, Reputation
        
        followers = float(data.get('followers_count', 0))
        friends = float(data.get('friends_count', 0))
        statuses = float(data.get('statuses_count', 0))
        
        # Calculate Reputation Ratio: Followers / (Friends + 1)
        reputation = followers / (friends + 1)
        
        # Prepare input vector (must match training shape)
        # Assuming the order is [followers, friends, statuses, reputation] based on description
        # Ideally we should verify this order, but based on typical sklearn usage and the prompt's list:
        # "You trained it on these four specific features: Followers Count, Friends Count, Statuses Count, Reputation Ratio"
        features = np.array([[followers, friends, statuses, reputation]])
        
        # Inference
        prediction = model.predict(features)[0] # 0 or 1
        probs = model.predict_proba(features)[0] # [prob_0, prob_1]
        
        bot_prob = probs[1]
        risk_score = int(bot_prob * 100)
        
        # Confidence logic (closer to 0 or 1 is higher confidence)
        confidence = int(abs(bot_prob - 0.5) * 2 * 100)
        
        # Reasoning Generation
        reasoning = []
        if reputation < 0.1:
            reasoning.append("Abnormally Low Reputation")
        if followers < 10 and friends > 1000:
            reasoning.append("Mass Follower Pattern")
        if statuses > 10000 and followers < 50:
            reasoning.append("High Volume Spam")
        if prediction == 1 and not reasoning:
            reasoning.append("Algorithmic Pattern Match")
            
        result = {
            "riskScore": risk_score,
            "confidence": confidence,
            "isBot": bool(prediction == 1),
            "reasoning": ", ".join(reasoning) if reasoning else "Normal Pattern",
            "features": {
                "followers": followers,
                "friends": friends,
                "statuses": statuses,
                "reputation": reputation
            }
        }
        
        return jsonify(result)

    except Exception as e:
        print(f"Prediction Error: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    if load_model():
        print("Starting Flask Server on Port 5000...")
        app.run(host='0.0.0.0', port=5000, debug=True)
    else:
        print("Server failed to start due to model error.")
