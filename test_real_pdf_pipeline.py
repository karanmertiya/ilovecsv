import os
from extraction_engine import process_file

real_pdf_path = r"C:\Users\ksmer\PlacementPrep\automation\selenium\5th Sem Results EEE\merged_all.pdf"
output_csv_path = r"C:\Users\ksmer\PlacementPrep\automation\selenium\5th Sem Results EEE\cleaned_results_comprehensive.csv"

def run_real_pdf():
    print(f"Reading real PDF: {real_pdf_path}")
    with open(real_pdf_path, 'rb') as f:
        pdf_bytes = f.read()
        
    print("Processing file through the comprehensive engine...")
    csv_out = process_file(pdf_bytes, "merged_all.pdf")
    
    print(f"\nWriting final output to {output_csv_path}...")
    with open(output_csv_path, 'w', encoding='utf-8') as f:
        f.write(csv_out)
        
    print("Done! Here is a preview of the generated CSV:")
    lines = csv_out.strip().split('\n')
    for line in lines[:10]:
        print(line)
    print(f"... ({len(lines)} rows total)")

if __name__ == "__main__":
    run_real_pdf()
