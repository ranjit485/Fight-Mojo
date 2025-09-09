from flask import Flask, request, jsonify, render_template
from transformers import pipeline
import re

app = Flask(__name__)

# ------------------- Load Model -------------------
generator = pipeline("text-generation", model="./model", tokenizer="./model")

def process_prompt(prompt, max_length=20, num_return_sequences=1):
    """Generate text and extract dominant emoji + sentence."""
    result = generator(
        prompt, max_length=max_length, num_return_sequences=num_return_sequences
    )[0]["generated_text"].strip()

    # Extract dominant emoji (first emoji after input)
    remaining_text = result[len(prompt):].strip()
    match = re.match(r"([\U0001F300-\U0001FAFF]+)", remaining_text)
    if match:
        oemo = match.group(1)
        sentence = remaining_text[len(oemo):].strip()
    else:
        oemo = ""
        sentence = remaining_text

    return {"emoji": prompt, "output": oemo, "sentence": sentence}


# ------------------- API ROUTE -------------------
@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json(force=True)
    prompts = data.get("emojis", [])
    max_length = data.get("max_length", 20)
    num_return_sequences = data.get("num_return_sequences", 1)

    outputs = [process_prompt(p, max_length, num_return_sequences) for p in prompts]
    return jsonify(outputs)


# ------------------- FRONTEND ROUTE -------------------
@app.route("/")
def index():
    return render_template("index.html")


# ------------------- Main -------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
