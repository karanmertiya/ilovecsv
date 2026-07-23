import pdfplumber
from collections import defaultdict

pdf_path = r'C:\Users\ksmer\PlacementPrep\automation\selenium\5th Sem Results EEE\merged_all.pdf'

def test_word_extraction():
    with pdfplumber.open(pdf_path) as pdf:
        page = pdf.pages[0]
        
        # Group words by approx Y coordinate
        rows = defaultdict(list)
        for word in page.extract_words():
            # Round to nearest 2 pixels to account for slight misalignment
            y = round(word['top'] / 2) * 2
            rows[y].append(word)
            
        # Sort rows by Y
        for y in sorted(rows.keys()):
            words = sorted(rows[y], key=lambda w: w['x0'])
            text = " ".join([w['text'] for w in words])
            print(f"Y={y}: {text}")

if __name__ == "__main__":
    test_word_extraction()
