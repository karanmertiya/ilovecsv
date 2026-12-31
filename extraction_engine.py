import pandas as pd
import io
import os
import re
import csv
import pdfplumber
from collections import defaultdict

def parse_subject_line(line):
    # Match the right side of the row: Grade, GP, CP, CiGi
    end_pattern = r"\s+([A-Z\+]+|ABS)\s+([\d\.]+)\s+([\d\.]+)\s+([\d\.]+)$"
    
    end_match = re.search(end_pattern, line)
    if not end_match:
        return None
        
    grade, gp, cp, cigi = end_match.groups()
    
    # Extract the remaining part before the grade block
    rest = line[:end_match.start()].strip()
    
    # The rightmost part of this block will be 4 or 5 numbers (Max, Min, Obt, [Int], Total)
    nums_pattern = r"((?:\s+(?:\d{1,3}|ABS)){4,5})$"
    nums_match = re.search(nums_pattern, rest)
    if not nums_match:
        return None
        
    nums_str = nums_match.group(1).strip()
    nums = nums_str.split()
    
    if len(nums) == 5:
        max_mks, min_mks, obt, int_obt, total = nums
    elif len(nums) == 4:
        max_mks, min_mks, obt, total = nums
        int_obt = None
    else:
        return None
        
    # The remainder is Code and Subject Name
    code_name = rest[:nums_match.start()].strip()
    if not code_name.split():
        return None
    code = code_name.split()[0]
    subj_name = " ".join(code_name.split()[1:])
    
    return {
        "subject_code": code,
        "subject_name": subj_name,
        "max_marks": max_mks,
        "min_marks": min_mks,
        "marks_obt": obt,
        "int_obt": int_obt,
        "total_obt": total,
        "grade": grade,
        "grade_point": gp,
        "credit_point": cp,
        "cigi": cigi
    }

def extract_comprehensive(page):
    """
    Groups words by Y coordinate to perfectly reconstruct table rows without visual merging bugs.
    Returns a list of dicts for each subject.
    """
    rows = defaultdict(list)
    for word in page.extract_words():
        y = round(word['top'] / 2) * 2
        rows[y].append(word)
        
    lines = []
    for y in sorted(rows.keys()):
        words = sorted(rows[y], key=lambda w: w['x0'])
        lines.append(" ".join([w['text'] for w in words]))
        
    page_text = "\n".join(lines)
    
    # Extract Student Metadata
    name_match = re.search(r"CANDIDATE'S NAME\s*:\s*(.*?)\s*ROLL No\.\s*:\s*(\S+)", page_text)
    enroll_match = re.search(r"ENROLLMENT No\.\s*:\s*(\S+)", page_text)
    sgpa_match = re.search(r"SGPA\s*([\d\.]+)", page_text)
    result_match = re.search(r"RESULT\s*:\s*([A-Za-z]+)", page_text)
    
    if not name_match:
        return []
        
    meta = {
        "candidate_name": name_match.group(1).strip(),
        "roll_no": name_match.group(2).strip(),
        "enrollment_no": enroll_match.group(1).strip() if enroll_match else "missing",
        "sgpa": sgpa_match.group(1).strip() if sgpa_match else "missing",
        "result": result_match.group(1).strip() if result_match else "missing"
    }
    
    subjects = []
    for i, line in enumerate(lines):
        subj = parse_subject_line(line)
        if subj:
            # Check if next line is a continuation of subject name
            if i + 1 < len(lines):
                next_line = lines[i+1].strip()
                # If next line starts with a bracket or alphabets and isn't another subject row
                if re.match(r"^[\(A-Za-z]+[\)A-Za-z\s]*$", next_line) and not parse_subject_line(next_line) and "TOTAL" not in next_line:
                    subj["subject_name"] += " " + next_line
            
            # Merge Metadata and Subject Data
            full_row = {**meta, **subj}
            subjects.append(full_row)
            
    return subjects

def coerce_and_clean_data(extracted_dicts):
    """
    Takes string-only dicts and applies aggressive type coercion and cleaning.
    """
    if not extracted_dicts:
        return pd.DataFrame()
        
    df = pd.DataFrame(extracted_dicts)
    
    # 1. Standardize headers (snake_case, lower, strip)
    df.columns = [str(c).strip().lower().replace(' ', '_') for c in df.columns]
    
    # 2. Global string cleaning and dirty null handling
    dirty_nulls = ['-', 'n/a', 'na', 'null', 'none', 'missing', '?', '']
    
    for col in df.columns:
        # Strip whitespace
        df[col] = df[col].astype(str).str.strip()
        # Replace dirty nulls with proper NA
        mask = df[col].str.lower().isin(dirty_nulls)
        df.loc[mask, col] = pd.NA
            
    # 3. Aggressive Type Coercion
    for col in df.columns:
        # Identifiers may contain leading zeros and must remain text.
        if col in {"roll_no", "enrollment_no", "subject_code", "candidate_name", "subject_name", "grade", "result"}:
            continue
        # Skip if all null
        if df[col].isna().all():
            continue
            
        # Try numeric first (stripping currency/commas)
        try:
            # Safely replace currency symbols and commas for non-nulls
            cleaned_num = df[col].astype(str).str.replace(r'[\$\,]', '', regex=True)
            cleaned_num = cleaned_num.replace('<NA>', pd.NA)
            
            # Coerce errors to NaN
            numeric_series = pd.to_numeric(cleaned_num, errors='coerce')
            
            # If we didn't lose any data (number of NaNs is the same), keep the conversion
            if numeric_series.notna().sum() > 0 and numeric_series.isna().sum() == df[col].isna().sum():
                df[col] = numeric_series
                continue
        except Exception:
            pass
            
        # Try datetime
        try:
            dt_series = pd.to_datetime(df[col], errors='coerce', format='mixed')
            if dt_series.notna().sum() > 0 and dt_series.isna().sum() == df[col].isna().sum():
                # Convert to standard string format YYYY-MM-DD
                df[col] = dt_series.dt.strftime('%Y-%m-%d')
                continue
        except Exception:
            pass
            
    return df

def generate_pristine_csv(df):
    """
    Outputs the cleaned DataFrame to a robust CSV format.
    """
    output = io.StringIO()
    # quoting=csv.QUOTE_MINIMAL ensures commas inside fields are wrapped in quotes
    df.to_csv(output, index=False, quoting=csv.QUOTE_MINIMAL, encoding='utf-8')
    return output.getvalue()

def extract_pdf_records(file_bytes):
    max_pages = max(1, int(os.getenv("MAX_PDF_PAGES", "100")))
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        if not pdf.pages:
            raise ValueError("The PDF has no pages.")
        if len(pdf.pages) > max_pages:
            raise ValueError(f"This PDF has more than the {max_pages}-page limit.")
        return [
            record
            for page in pdf.pages
            for record in extract_comprehensive(page)
        ]

def process_file(file_bytes, file_name):
    """Main pipeline function."""
    if not isinstance(file_name, str) or not file_name.lower().endswith('.pdf'):
        raise ValueError("Only marksheet PDFs are supported")
    extracted_dicts = extract_pdf_records(file_bytes)
        
    # 3. Type Coercion & Cleaning
    clean_df = coerce_and_clean_data(extracted_dicts)
    
    # 4. CSV Export
    csv_string = generate_pristine_csv(clean_df)
    
    return csv_string

def process_file_json(file_bytes, file_name):
    if not isinstance(file_name, str) or not file_name.lower().endswith('.pdf'):
        raise ValueError("Only marksheet PDFs are supported")
    extracted_dicts = extract_pdf_records(file_bytes)

    clean_df = coerce_and_clean_data(extracted_dicts)
    clean_df = clean_df.replace({pd.NA: None})
    import numpy as np
    clean_df = clean_df.replace({np.nan: None})
    
    return clean_df.to_dict(orient='records')
