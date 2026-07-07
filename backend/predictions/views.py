from rest_framework import status, viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.views import APIView

from .ml_model import get_metadata, predict_charges
from .models import Prediction
from .serializers import PredictionInputSerializer, PredictionSerializer


class PredictView(APIView):
    def post(self, request):
        serializer = PredictionInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        charges = predict_charges(**data)
        prediction = Prediction.objects.create(
            user=request.user, predicted_charges=round(charges, 2), **data
        )
        return Response(
            PredictionSerializer(prediction).data, status=status.HTTP_201_CREATED
        )


class PredictionHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PredictionSerializer
    filterset_fields = ['sex', 'smoker', 'region', 'children']
    search_fields = ['sex', 'smoker', 'region', 'user__username']
    ordering_fields = [
        'age',
        'bmi',
        'children',
        'predicted_charges',
        'created_at',
    ]
    ordering = ['-created_at']

    def get_queryset(self):
        qs = Prediction.objects.select_related('user')
        if self.request.user.is_staff:
            return qs
        return qs.filter(user=self.request.user)


@api_view(['GET'])
def model_info(request):
    return Response(get_metadata())
