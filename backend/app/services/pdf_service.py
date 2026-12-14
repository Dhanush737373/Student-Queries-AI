import os
from typing import List, Dict, Any

def extract_text_from_pdf_bytes(pdf_bytes: bytes) -> str:
    """Extract text from PDF file bytes using PyMuPDF (fitz) with pypdf fallback."""
    full_text = []
    
    # Try PyMuPDF
    try:
        import fitz  # PyMuPDF
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        for page_num in range(len(doc)):
            page = doc[page_num]
            text = page.get_text("text")
            if text:
                full_text.append(text)
        doc.close()
        return "\n\n".join(full_text)
    except Exception as e:
        print(f"PyMuPDF extraction notice: {e}. Trying pypdf fallback...")
    
    # Fallback to pypdf
    try:
        import pypdf
        import io
        reader = pypdf.PdfReader(io.BytesIO(pdf_bytes))
        for page in reader.pages:
            t = page.extract_text()
            if t:
                full_text.append(t)
        return "\n\n".join(full_text)
    except Exception as e:
        raise ValueError(f"Could not extract text from PDF: {str(e)}")

def extract_text_from_pdf_file(file_path: str) -> str:
    with open(file_path, "rb") as f:
        return extract_text_from_pdf_bytes(f.read())
