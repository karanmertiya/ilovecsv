from flask import Flask, request, jsonify
from flask_cors import CORS
from extraction_engine import process_file_json
import traceback

app = Flask(__name__)
CORS(app)  # Allow cross-origin requests from the React dev server

@app.route('/api/extract', methods=['POST'])
def extract_data():
    if 'file' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    try:
        file_bytes = file.read()
        
        # Extract raw text for the mapping UI using AST/N-gram periodicity
        import pdfplumber
        import io
        import re
        from collections import defaultdict
        
        raw_text = ""
        if file.filename.lower().endswith('.pdf'):
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                full_text = ""
                for i in range(min(3, len(pdf.pages))):
                    full_text += pdf.pages[i].extract_text() + "\n"
                    
            lines = full_text.split('\n')
            fingerprints = [re.sub(r'\s+', ' ', re.sub(r'\d+', '', line)).strip() for line in lines if line.strip()]
            
            seen_grams = {}
            periods = defaultdict(int)
            for i in range(len(fingerprints) - 4):
                gram = tuple(fingerprints[i:i+5])
                if gram in seen_grams:
                    dist = i - seen_grams[gram][-1]
                    if dist > 10: periods[dist] += 1
                    seen_grams[gram].append(i)
                else:
                    seen_grams[gram] = [i]
            
            if periods:
                best_period = max(periods.items(), key=lambda x: x[1])[0]
                original_lines = [line for line in lines if line.strip()]
                start_idx = 0
                for gram, occs in seen_grams.items():
                    if len(occs) >= 2 and (occs[1] - occs[0]) == best_period:
                        start_idx = occs[0]
                        break
                raw_text = "\n".join(original_lines[start_idx:start_idx+best_period])
            else:
                raw_text = "\n".join(lines[:50]) # Fallback
                
        records = process_file_json(file_bytes, file.filename)
        return jsonify({"success": True, "data": records, "raw_text": raw_text})
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)
