import pdfplumber
import difflib
import re
import pprint

pdf_path = r'C:\Users\ksmer\PlacementPrep\automation\selenium\5th Sem Results EEE\merged_all.pdf'

def extract_text_from_page(page):
    return page.extract_text()

def analyze_pdf():
    with pdfplumber.open(pdf_path) as pdf:
        text1 = extract_text_from_page(pdf.pages[0])
        text2 = extract_text_from_page(pdf.pages[1])
        
    # Split by words to do a word-level diff
    words1 = re.split(r'(\s+)', text1)
    words2 = re.split(r'(\s+)', text2)
    
    sm = difflib.SequenceMatcher(None, words1, words2)
    
    highlights = []
    
    # We want to identify the dynamic parts (replace them with placeholders)
    # and the static parts.
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        segment = "".join(words1[i1:i2])
        if not segment.strip():
            # Just whitespace, keep as static
            highlights.append({"type": "static", "value": segment})
            continue
            
        if tag == 'equal':
            highlights.append({"type": "static", "value": segment})
        else:
            # It's a difference (replace or delete), this means it's dynamic data!
            highlights.append({"type": "dynamic", "value": segment.strip(), "raw_value": segment})
            
    # Combine consecutive static/dynamic blocks
    combined = []
    for h in highlights:
        if combined and combined[-1]['type'] == h['type']:
            combined[-1]['value'] += h['value']
        else:
            combined.append(h.copy())
            
    # Post-processing: Merge short static blocks (less than 15 chars) between dynamic blocks
    # This prevents tabular data coincidences (like two students getting "A 8.0") from breaking the dynamic block.
    final_blocks = []
    for block in combined:
        if block['type'] == 'static' and len(block['value'].strip()) < 15:
            # Change to dynamic
            block['type'] = 'dynamic'
            
        if final_blocks and final_blocks[-1]['type'] == block['type']:
            final_blocks[-1]['value'] += block['value']
        else:
            final_blocks.append(block)
            
    # Print the first few combined blocks
    for i, c in enumerate(final_blocks[:20]):
        print(f"[{c['type'].upper()}] {repr(c['value'])}")
        
if __name__ == "__main__":
    analyze_pdf()
