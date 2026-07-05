from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import PredictionHistoryViewSet, PredictView, model_info

router = DefaultRouter()
router.register('history', PredictionHistoryViewSet, basename='history')

urlpatterns = [
    path('predict/', PredictView.as_view(), name='predict'),
    path('model-info/', model_info, name='model-info'),
    path('', include(router.urls)),
]
