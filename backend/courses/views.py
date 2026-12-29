from rest_framework import viewsets
from rest_framework.parsers import (
    JSONParser,
    MultiPartParser,
    FormParser
)

from .models import Course, Document, DocumentChunk
from .serializers import CourseSerializer, DocumentSerializer
from .services.pdf_extractor import extract_text_from_pdf
from .services.text_chunker import split_text_into_chunks


class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all().order_by('-created_at')
    serializer_class = CourseSerializer



class DocumentViewSet(viewsets.ModelViewSet):
    queryset = Document.objects.all().order_by('-uploaded_at')
    serializer_class = DocumentSerializer
    parser_classes = [
        JSONParser,
        MultiPartParser,
        FormParser
    ]

    def get_queryset(self):
        queryset = super().get_queryset()
        course_id = self.request.query_params.get('course')

        if course_id:
            queryset = queryset.filter(course_id=course_id)

        return queryset


    def perform_create(self, serializer):
        document = serializer.save()

        try:
            extracted_text = extract_text_from_pdf(
                document.file.path
            )

            chunks = split_text_into_chunks(extracted_text)

            document.extracted_text = extracted_text
            document.save(update_fields=['extracted_text'])

            DocumentChunk.objects.bulk_create([
                DocumentChunk(
                    document=document,
                    chunk_index=index,
                    content=chunk
                )
                for index, chunk in enumerate(chunks)
            ])

        except Exception:
            document.file.delete(save=False)
            document.delete()
            raise


    def perform_destroy(self, instance):
        file = instance.file
        instance.delete()
        file.delete(save=False)
