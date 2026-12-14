"""
Plant Doctor AI - MobileNetV2 Training Script
Can be run on Google Colab (free GPU) or locally with Python 3.9+ & TensorFlow.
"""

import os
import json
import tensorflow as tf
from tensorflow.keras import layers

IMAGE_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 10

def train_and_export():
    print("TensorFlow Version:", tf.__version__)
    print("GPU Available:", len(tf.config.list_physical_devices('GPU')) > 0)

    # 1. Dataset download via kagglehub or local directory
    try:
        import kagglehub
        print("Downloading PlantVillage dataset via kagglehub...")
        path = kagglehub.dataset_download("emmarex/plantdisease")
        dataset_dir = os.path.join(path, "PlantVillage")
        if not os.path.exists(dataset_dir):
            dataset_dir = path
    except Exception as e:
        print("kagglehub error or not available. Looking for local 'PlantVillage' folder...", e)
        dataset_dir = "./PlantVillage"

    if not os.path.exists(dataset_dir):
        print(f"Dataset directory '{dataset_dir}' not found. Please provide path to PlantVillage images.")
        return

    # 2. Data pipeline (80% train, 20% validation)
    print("Loading dataset from:", dataset_dir)
    train_ds = tf.keras.utils.image_dataset_from_directory(
        dataset_dir,
        validation_split=0.2,
        subset="training",
        seed=123,
        image_size=IMAGE_SIZE,
        batch_size=BATCH_SIZE,
        label_mode='categorical'
    )
    val_ds = tf.keras.utils.image_dataset_from_directory(
        dataset_dir,
        validation_split=0.2,
        subset="validation",
        seed=123,
        image_size=IMAGE_SIZE,
        batch_size=BATCH_SIZE,
        label_mode='categorical'
    )

    class_names = train_ds.class_names
    print(f"Detected {len(class_names)} classes.")

    # 3. Model Architecture with internal preprocessing
    data_augmentation = tf.keras.Sequential([
        layers.RandomFlip("horizontal_and_vertical"),
        layers.RandomRotation(0.15),
        layers.RandomZoom(0.1),
    ])

    base_model = tf.keras.applications.MobileNetV2(
        input_shape=(224, 224, 3),
        include_top=False,
        weights='imagenet'
    )
    base_model.trainable = False

    inputs = tf.keras.Input(shape=(224, 224, 3), name="input_image")
    x = data_augmentation(inputs)
    x = tf.keras.applications.mobilenet_v2.preprocess_input(x)
    x = base_model(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.2)(x)
    outputs = layers.Dense(len(class_names), activation='softmax', name="predictions")(x)

    model = tf.keras.Model(inputs, outputs)
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )

    # 4. Train Model
    print("Starting training...")
    model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=EPOCHS,
        callbacks=[
            tf.keras.callbacks.EarlyStopping(monitor='val_loss', patience=3, restore_best_weights=True),
        ]
    )

    # 5. Export to TFLite
    print("Converting to TFLite format...")
    converter = tf.lite.TFLiteConverter.from_keras_model(model)
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    tflite_model = converter.convert()

    output_path = "plant_disease_model.tflite"
    with open(output_path, "wb") as f:
        f.write(tflite_model)

    print(f"✓ Model successfully exported to {output_path} ({os.path.getsize(output_path) / (1024*1024):.2f} MB)")

if __name__ == "__main__":
    train_and_export()
