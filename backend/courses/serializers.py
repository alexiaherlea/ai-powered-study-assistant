from rest_framework import serializers
from .models import Course, Document


class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = [
            'id',
            'name',
            'description',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = [
            'id',
            'course',
            'file',
            'uploaded_at'
        ]
        read_only_fields = ['id', 'uploaded_at']

    def validate_file(self, file):
        if file.size > 10 * 1024 * 1024:
            raise serializers.ValidationError(
                'Maximum file size is 10 MB.'
            )

        if not file.name.lower().endswith('.pdf'):
            raise serializers.ValidationError(
                'Only PDF files are allowed.'
            )

        if file.read(5) != b'%PDF-':
            raise serializers.ValidationError(
                'Invalid PDF file.'
            )

        file.seek(0)
        return file
