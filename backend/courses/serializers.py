from pathlib import Path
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
    name = serializers.SerializerMethodField()
    size = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = [
            'id',
            'course',
            'file',
            'name',
            'size',
            'uploaded_at',
        ]
        read_only_fields = [
            'id',
            'name',
            'size',
            'uploaded_at',
        ]

    def get_name(self, obj):
        return Path(obj.file.name).name

    def get_size(self, obj):
        return obj.file.size if obj.file else 0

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
