import pymupdf


def extract_text_from_pdf(file_path: str) -> str:
    text_parts = []

    with pymupdf.open(file_path) as document:
        for page in document:
            page_text = page.get_text("text")
            if page_text.strip():
                text_parts.append(page_text)

    return "\n\n".join(text_parts)
