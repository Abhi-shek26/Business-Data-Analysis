import fitz  # PyMuPDF
from PIL import Image
import os
from pathlib import Path

def convert_pdf_to_jpeg(pdf_path):
    pdf_path = Path(pdf_path)
    pdf_name = pdf_path.stem
    output_dir = pdf_path.parent / pdf_name

    # Ensure output directory exists
    output_dir.mkdir(parents=True, exist_ok=True)

    # Load PDF
    doc = fitz.open(pdf_path)

    for page_number in range(len(doc)):
        page = doc.load_page(page_number)
        pix = page.get_pixmap(dpi=200)

        image = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)

        output_path = output_dir / f"{pdf_name}_page{page_number+1}.jpg"
        image.save(output_path, "JPEG", quality=95)

        print(f"Saved: {output_path}")

    doc.close()

def process_directory_p(directory):
    directory = Path(directory)

    for file_path in directory.rglob("*.pdf"):
        print(f"Processing: {file_path}")
        convert_pdf_to_jpeg(file_path)

# Example usage: replace with your target directory path
process_directory_p("data")
