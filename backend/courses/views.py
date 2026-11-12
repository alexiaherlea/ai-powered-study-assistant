from rest_framework import viewsets
from rest_framework.parsers import (
    JSONParser,
    MultiPartParser,
    FormParser
)

from .models import Course, Document
from .serializers import CourseSerializer, DocumentSerializer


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
