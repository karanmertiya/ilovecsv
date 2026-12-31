from collections import defaultdict
import io
import os
import re

import pdfplumber
from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.exceptions import RequestEntityTooLarge

from extraction_engine import process_file_json


def configured_origins():
    raw_origins = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
    )
    return [origin.strip().rstrip("/") for origin in raw_origins.split(",") if origin.strip()]


app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = max(1, int(os.getenv("MAX_UPLOAD_MB", "15"))) * 1024 * 1024
CORS(app, resources={r"/api/*": {"origins": configured_origins()}})


@app.errorhandler(RequestEntityTooLarge)
def file_too_large(_error):
    return jsonify({"error": f"PDF is too large. Maximum upload size is {app.config['MAX_CONTENT_LENGTH'] // (1024 * 1024)} MB."}), 413


@app.get("/health")
def health_check():
    return jsonify({"status": "ok", "service": "Extractify API"})


def extract_preview_text(file_bytes):
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        lines = []
        for page in pdf.pages[:3]:
            lines.extend((page.extract_text() or "").splitlines())

    original_lines = [line.strip() for line in lines if line.strip()]
    if not original_lines:
        return ""

    fingerprints = [
        re.sub(r"\s+", " ", re.sub(r"\d+", "", line)).strip()
        for line in original_lines
    ]
    seen_grams = {}
    periods = defaultdict(int)
    for index in range(max(0, len(fingerprints) - 4)):
        gram = tuple(fingerprints[index:index + 5])
        occurrences = seen_grams.setdefault(gram, [])
        if occurrences:
            distance = index - occurrences[-1]
            if distance > 10:
                periods[distance] += 1
        occurrences.append(index)

    if periods:
        best_period = max(periods.items(), key=lambda item: item[1])[0]
        start_index = next(
            (
                occurrences[0]
                for occurrences in seen_grams.values()
                if len(occurrences) >= 2 and occurrences[1] - occurrences[0] == best_period
            ),
            0,
        )
        preview_lines = original_lines[start_index:start_index + best_period]
    else:
        preview_lines = original_lines[:50]

    return "\n".join(preview_lines[:100])


@app.post("/api/extract")
def extract_data():
    uploaded_file = request.files.get("file")
    if uploaded_file is None:
        return jsonify({"error": "No file uploaded."}), 400
    if not uploaded_file.filename:
        return jsonify({"error": "No file selected."}), 400
    if not uploaded_file.filename.lower().endswith(".pdf"):
        return jsonify({"error": "Only marksheet PDFs are supported."}), 400

    file_bytes = uploaded_file.read()
    if not file_bytes:
        return jsonify({"error": "The uploaded file is empty."}), 400
    if b"%PDF-" not in file_bytes[:1024]:
        return jsonify({"error": "The uploaded file does not appear to be a valid PDF."}), 400

    try:
        records = process_file_json(file_bytes, uploaded_file.filename)
        raw_text = extract_preview_text(file_bytes)
    except ValueError as error:
        return jsonify({"error": str(error)}), 422
    except Exception:
        app.logger.exception("PDF extraction failed")
        return jsonify({"error": "Could not read this PDF. Try an unlocked PDF with selectable text."}), 422

    return jsonify({"success": True, "data": records, "raw_text": raw_text})


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
