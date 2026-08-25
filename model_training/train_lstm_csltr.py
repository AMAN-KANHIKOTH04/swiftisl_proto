import os
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
from tensorflow.keras.callbacks import TensorBoard
# pyrefly: ignore [missing-import]
import tensorflowjs as tfjs

# Define ISL Vocabulary based on Dataset
VOCABULARY = ['COW', 'CYCLING', 'FISH', 'HI', 'PLANE', 'THANKS']
NUM_CLASSES = len(VOCABULARY)
SEQUENCE_LENGTH = 20
FEATURES_PER_FRAME = 21 * 3 * 2 # 126 (left hand + right hand)

DATA_PATH = '/tmp/isl_dataset_extracted/Data'

def build_model():
    """Builds a larger word-level classification LSTM."""
    model = Sequential()
    model.add(LSTM(128, return_sequences=True, activation='relu', input_shape=(SEQUENCE_LENGTH, FEATURES_PER_FRAME)))
    model.add(Dropout(0.2))
    model.add(LSTM(256, return_sequences=True, activation='relu'))
    model.add(Dropout(0.2))
    model.add(LSTM(128, return_sequences=False, activation='relu'))
    model.add(Dense(128, activation='relu'))
    model.add(Dense(64, activation='relu'))
    model.add(Dense(NUM_CLASSES, activation='softmax'))
    
    model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['categorical_accuracy'])
    return model

def load_data():
    X = []
    y = []
    for label_idx, action in enumerate(VOCABULARY):
        action_path = os.path.join(DATA_PATH, action)
        if not os.path.exists(action_path):
            continue
            
        for sequence in os.listdir(action_path):
            sequence_path = os.path.join(action_path, sequence)
            if not os.path.isdir(sequence_path):
                continue
                
            window = []
            # We assume sequence lengths are 20 frames (0.npy to 19.npy)
            for frame_num in range(SEQUENCE_LENGTH):
                frame_path = os.path.join(sequence_path, f"{frame_num}.npy")
                if os.path.exists(frame_path):
                    arr = np.load(frame_path)
                    # The dataset has 258 features (Pose + Hands)
                    # We only want the last 126 (Left Hand + Right Hand)
                    hand_features = arr[-126:]
                    window.append(hand_features)
                else:
                    # Pad with zeros if missing
                    window.append(np.zeros(126))
            
            X.append(window)
            
            # One-hot encode label
            label = np.zeros(NUM_CLASSES)
            label[label_idx] = 1
            y.append(label)
            
    return np.array(X), np.array(y)

if __name__ == "__main__":
    print("Initializing ISL-CSLTR Word Classification Model...")
    model = build_model()
    model.summary()
    
    print("\n--- Loading Real Sequence Data ---")
    X, y = load_data()
    print(f"Loaded {X.shape[0]} sequences.")
    print(f"X shape: {X.shape}, y shape: {y.shape}")
    
    if X.shape[0] > 0:
        # Train harder: 250 epochs
        model.fit(X, y, epochs=250)
    else:
        print("No data found! Did you extract it properly?")
    
    export_dir = "tfjs_model"
    print(f"\nExporting model to {export_dir} ...")
    tfjs.converters.save_keras_model(model, export_dir)
    print("Done! Copy the contents of 'tfjs_model' to your React app's 'public/model' folder.")
