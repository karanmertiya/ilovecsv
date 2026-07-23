import pdfplumber
import re
from collections import defaultdict

pdf_path = r'C:\Users\ksmer\PlacementPrep\automation\selenium\5th Sem Results EEE\merged_all.pdf'

def get_line_fingerprint(text):
    # Remove all numbers and excessive whitespace to get the structural "skeleton" of the line
    skeleton = re.sub(r'\d+', '', text)
    skeleton = re.sub(r'\s+', ' ', skeleton).strip()
    return skeleton

def find_repeating_units():
    with pdfplumber.open(pdf_path) as pdf:
        text = ""
        # Get first 3 pages to find repetitions
        for i in range(min(3, len(pdf.pages))):
            text += pdf.pages[i].extract_text() + "\n"
            
    lines = text.split('\n')
    fingerprints = [get_line_fingerprint(line) for line in lines if line.strip()]
    
    # Plagiarism/AST-style detection: N-gram Periodicity
    # We find a 5-gram of structural lines that appears multiple times,
    # and the distance (in lines) between its appearances is the size of the repeating unit!
    
    n = len(fingerprints)
    gram_size = 5
    
    seen_grams = {}
    periods = defaultdict(int)
    
    for i in range(n - gram_size + 1):
        gram = tuple(fingerprints[i:i+gram_size])
        if gram in seen_grams:
            # We found a repeat! The distance is a candidate period.
            distance = i - seen_grams[gram][-1]
            if distance > 10: # A repeating unit should be at least 10 lines
                periods[distance] += 1
            seen_grams[gram].append(i)
        else:
            seen_grams[gram] = [i]
            
    if not periods:
        print("No repeating units found.")
        return
        
    # The most common distance is the size of our repeating unit!
    best_period = max(periods.items(), key=lambda x: x[1])[0]
    
    print(f"Size of Largest Repeating Unit (AST Period): {best_period} lines.")
    
    # Extract the first full unit
    original_lines = [line for line in lines if line.strip()]
    # Start from the first occurrence of a gram that has this period
    start_idx = 0
    for gram, occurrences in seen_grams.items():
        if len(occurrences) >= 2 and (occurrences[1] - occurrences[0]) == best_period:
            start_idx = occurrences[0]
            break
            
    repeating_unit = original_lines[start_idx:start_idx+best_period]
    
    print("\n--- LARGEST REPEATING UNIT DETECTED ---")
    print("\n".join(repeating_unit[:15]))
    print("... (truncated) ...")
    print("\n".join(repeating_unit[-5:]))

if __name__ == "__main__":
    find_repeating_units()
