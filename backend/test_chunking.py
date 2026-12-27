
from courses.services.text_chunker import split_text_into_chunks

text = (
    "Artificial intelligence is a field of computer science. "
    "Machine learning allows systems to learn from data. "
) * 20

chunks = split_text_into_chunks(
    text,
    chunk_size=200,
    overlap=50
)

print(f"Total chunks: {len(chunks)}")

for index, chunk in enumerate(chunks, start=1):
    print(f"\nChunk {index}:")
    print(chunk)
