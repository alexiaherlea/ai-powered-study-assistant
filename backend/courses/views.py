from rest_framework import viewsets
from rest_framework.parsers import (
    JSONParser,
    MultiPartParser,
    FormParser
)

from .models import Course, Document
from .serializers import CourseSerializer, DocumentSerializer
from .services.pdf_extractor import extract_text_from_pdf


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
            document.extracted_text = extract_text_from_pdf(
                document.file.path
            )
            document.save(update_fields=['extracted_text'])
        except Exception:
            document.file.delete(save=False)
            document.delete()
            raise
