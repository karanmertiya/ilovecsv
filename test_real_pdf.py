import pdfplumber
import re

pdf_path = r'C:\Users\ksmer\PlacementPrep\automation\selenium\5th Sem Results EEE\merged_all.pdf'

def extract_from_page(page_text):
    if not page_text:
        return None
        
    name_match = re.search(r"CANDIDATE'S NAME\s*:\s*(.*?)\s*ROLL No\.\s*:\s*(\S+)", page_text)
    enroll_match = re.search(r"ENROLLMENT No\.\s*:\s*(\S+)", page_text)
    sgpa_match = re.search(r"SGPA\s*([\d\.]+)", page_text)
    result_match = re.search(r"RESULT\s*:\s*([A-Za-z]+)", page_text)
    
    if not name_match:
        return None
        
    return {
        "Candidate Name": name_match.group(1).strip(),
        "Roll No": name_match.group(2).strip(),
        "Enrollment No": enroll_match.group(1).strip() if enroll_match else None,
        "SGPA": sgpa_match.group(1).strip() if sgpa_match else None,
        "Result": result_match.group(1).strip() if result_match else None
    }

if __name__ == "__main__":
    with pdfplumber.open(pdf_path) as pdf:
        # Test first 3 pages
        for i in range(min(3, len(pdf.pages))):
            text = pdf.pages[i].extract_text()
            print(f"--- PAGE {i+1} ---")
            print(extract_from_page(text))
