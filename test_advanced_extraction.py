import pdfplumber
import re
from collections import defaultdict
import pprint

pdf_path = r'C:\Users\ksmer\PlacementPrep\automation\selenium\5th Sem Results EEE\merged_all.pdf'

def parse_subject_line(line):
    end_pattern = r"\s+([A-Z\+]+|ABS)\s+([\d\.]+)\s+([\d\.]+)\s+([\d\.]+)$"
    
    end_match = re.search(end_pattern, line)
    if not end_match:
        return None
        
    grade, gp, cp, cigi = end_match.groups()
    
    rest = line[:end_match.start()].strip()
    
    nums_pattern = r"((?:\s+\d{1,3}|ABS){4,5})$"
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
        
    code_name = rest[:nums_match.start()].strip()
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
    rows = defaultdict(list)
    for word in page.extract_words():
        y = round(word['top'] / 2) * 2
        rows[y].append(word)
        
    lines = []
    for y in sorted(rows.keys()):
        words = sorted(rows[y], key=lambda w: w['x0'])
        lines.append(" ".join([w['text'] for w in words]))
        
    page_text = "\n".join(lines)
    
    # Extract Metadata
    name_match = re.search(r"CANDIDATE'S NAME\s*:\s*(.*?)\s*ROLL No\.\s*:\s*(\S+)", page_text)
    enroll_match = re.search(r"ENROLLMENT No\.\s*:\s*(\S+)", page_text)
    sgpa_match = re.search(r"SGPA\s*([\d\.]+)", page_text)
    result_match = re.search(r"RESULT\s*:\s*([A-Za-z]+)", page_text)
    
    if not name_match:
        return []
        
    meta = {
        "candidate_name": name_match.group(1).strip(),
        "roll_no": name_match.group(2).strip(),
        "enrollment_no": enroll_match.group(1).strip() if enroll_match else None,
        "sgpa": sgpa_match.group(1).strip() if sgpa_match else None,
        "result": result_match.group(1).strip() if result_match else None
    }
    
    subjects = []
    for i, line in enumerate(lines):
        subj = parse_subject_line(line)
        if subj:
            # Check if next line is a continuation of subject name
            if i + 1 < len(lines):
                next_line = lines[i+1].strip()
                # If next line has no numbers and starts with '(' or alphabets
                if re.match(r"^[\(A-Za-z]+[\)A-Za-z\s]*$", next_line) and not parse_subject_line(next_line) and "TOTAL" not in next_line:
                    subj["subject_name"] += " " + next_line
            
            # Combine meta and subj
            full_row = {**meta, **subj}
            subjects.append(full_row)
            
    return subjects

if __name__ == "__main__":
    with pdfplumber.open(pdf_path) as pdf:
        subs = extract_comprehensive(pdf.pages[0])
        pprint.pprint(subs)
