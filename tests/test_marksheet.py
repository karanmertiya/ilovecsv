import io
import csv

import pandas as pd
import pytest

from extraction_engine import (
    parse_subject_line, extract_comprehensive, coerce_and_clean_data,
    generate_pristine_csv, process_file, process_file_json,
)


def test_subject_and_absent_marks():
    row = parse_subject_line("CS101 Data Structures 100 35 ABS 20 20 F 0 4 0")
    assert row["subject_code"] == "CS101"
    assert row["subject_name"] == "Data Structures"
    assert row["marks_obt"] == "ABS"
    assert parse_subject_line("unrelated text") is None


def test_pdf_word_order_and_metadata():
    lines = [
        "CANDIDATE'S NAME : Ada Example ROLL No. : 00123",
        "ENROLLMENT No. : 00042",
        "CS101 Data Structures 100 35 70 20 90 A 9 4 36",
        "SGPA 9.0",
        "RESULT : PASS",
    ]
    class Page:
        def extract_words(self):
            return list(reversed([
                {"text": word, "top": i*10, "x0": j*10}
                for i, line in enumerate(lines) for j, word in enumerate(line.split())
            ]))
    rows = extract_comprehensive(Page())
    assert len(rows) == 1
    assert rows[0]["roll_no"] == "00123"
    assert rows[0]["subject_code"] == "CS101"
    cleaned = coerce_and_clean_data(rows)
    assert cleaned.loc[0, "enrollment_no"] == "00042"
    assert cleaned.loc[0, "total_obt"] == 90


def test_csv_quotes_and_nulls():
    df = coerce_and_clean_data([{"roll_no": "0012", "subject_name": "Math, II", "marks_obt": "-"}])
    result = list(csv.DictReader(io.StringIO(generate_pristine_csv(df))))
    assert result == [{"roll_no": "0012", "subject_name": "Math, II", "marks_obt": ""}]
    assert pd.isna(df.loc[0, "marks_obt"])


@pytest.mark.parametrize("fn", [process_file, process_file_json])
def test_unsupported_format_is_reported(fn):
    with pytest.raises(ValueError, match="Only marksheet PDFs"):
        fn(b"example", "input.txt")
