from flask import Flask, jsonify, render_template, send_from_directory, request, redirect, url_for
import pandas as pd
import os
import joblib
import warnings

warnings.filterwarnings("ignore", category=UserWarning, module="sklearn")

app = Flask(__name__)

# ---------- CONFIG ----------
CSV_PATH = "assignment3_ii.csv"   # dataset
MODEL_PATH = "model/logistic_model_tfidf.pkl"         # <-- trained classifier
VECTORIZER_PATH = "model/tfidf_vectorizer.pkl"  # <-- tf-idf vectorizer

# ---------- LOAD MODEL + VECTORIZER ----------
model = joblib.load(MODEL_PATH)
vectorizer = joblib.load(VECTORIZER_PATH)


# ---------- ROUTES ----------
@app.route("/")
def home():
    return render_template("index.html")

@app.route("/about")
def about():
    return render_template("about.html")

@app.route("/item.html")
def item_page():
    return render_template("item.html")

@app.route("/review")
def review_page():
    return render_template("review.html")


# ---------- API ----------
@app.route("/api/items")
def get_items():
    try:
        df = pd.read_csv(CSV_PATH)
        df = df[df["Clothing ID"].notna()]
        grouped = df.groupby("Clothing ID", as_index=False).first().reset_index(drop=True)
        return jsonify(grouped.to_dict(orient="records"))
    except Exception as e:
        return jsonify({"error": str(e)})


@app.route("/api/item/<int:item_id>")
def get_item(item_id):
    try:
        df = pd.read_csv(CSV_PATH)
        df = df[df["Clothing ID"] == item_id]
        if df.empty:
            return jsonify({"error": "Item not found"})
        return jsonify(df.to_dict(orient="records"))
    except Exception as e:
        return jsonify({"error": str(e)})


@app.route("/api/predict", methods=["POST"])
def predict():
    try:
        data = request.json
        text = (data.get("title", "") + " " + data.get("desc", "")).strip()

        # Transform with TF-IDF vectorizer
        X = vectorizer.transform([text])
        pred = model.predict(X)[0]

        return jsonify({"predicted": int(pred)})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/add_review", methods=["POST"])
def add_review():
    try:
        data = request.get_json()
        item_id = int(data["item_id"])
        new_row = {
            "Clothing ID": item_id,
            "Title": data.get("title", ""),
            "Review Text": data.get("desc", ""),
            "Rating": data.get("rating", ""),
            "Recommended IND": 1 if data.get("recommended") else 0
        }

        new_file = "new_reviews.csv"
        if not os.path.exists(new_file) or os.stat(new_file).st_size == 0:
            pd.DataFrame([new_row]).to_csv(new_file, index=False)
        else:
            pd.DataFrame([new_row]).to_csv(new_file, mode="a", index=False, header=False)

        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/new_reviews/<int:item_id>")
def get_new_reviews(item_id):
    try:
        new_file = "new_reviews.csv"
        if not os.path.exists(new_file) or os.stat(new_file).st_size == 0:
            return jsonify([])

        df_new = pd.read_csv(new_file)
        df_new = df_new[df_new["Clothing ID"] == item_id]
        return jsonify(df_new.to_dict(orient="records"))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ---------- STATIC ----------
@app.route("/static/<path:filename>")
def static_files(filename):
    return send_from_directory("static", filename)


if __name__ == "__main__":
    app.run(debug=True)
