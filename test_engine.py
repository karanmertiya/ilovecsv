import os
from extraction_engine import process_file

messy_text = """
We received the following unstructured records today:

Some random text that should be ignored by the pattern matcher.
Name: John Doe | Amount: $1,234.56 | Date: 01/15/2023
Name: Jane Smith | Amount: $987.00 | Date: 2023-02-28
More garbage text...
Name: N/A | Amount: - | Date: missing
Name: Bob, Jr. | Amount: $1,000,000 | Date: 12-31-2022
"""

def test():
    print("--- RAW UNSTRUCTURED TEXT ---")
    print(messy_text.strip())
    print("\nProcessing...")
    
    csv_out = process_file(messy_text.encode('utf-8'), "sample.txt")
    
    print("\n--- PRISTINE CSV OUTPUT ---")
    print(csv_out)
    print("Notice how:")
    print("- 'Bob, Jr.' is properly quoted because of the comma")
    print("- Amounts are converted to floats (commas and $ removed)")
    print("- Dates are standardized to YYYY-MM-DD")
    print("- N/A, '-', and 'missing' are converted to true nulls (blanks in CSV)")
    
if __name__ == "__main__":
    test()
