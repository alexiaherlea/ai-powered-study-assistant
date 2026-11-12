from rest_framework.routers import DefaultRouter
from .views import CourseViewSet, DocumentViewSet

router = DefaultRouter()

router.register('courses', CourseViewSet)
router.register('documents', DocumentViewSet)

urlpatterns = router.urls