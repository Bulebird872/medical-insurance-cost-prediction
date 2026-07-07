from rest_framework import serializers

from .models import Prediction


class PredictionInputSerializer(serializers.Serializer):
    age = serializers.IntegerField(min_value=0, max_value=120)
    sex = serializers.ChoiceField(choices=['male', 'female'])
    bmi = serializers.FloatField(min_value=10, max_value=60)
    children = serializers.IntegerField(min_value=0, max_value=20)
    smoker = serializers.ChoiceField(choices=['yes', 'no'])
    region = serializers.ChoiceField(
        choices=['northeast', 'northwest', 'southeast', 'southwest']
    )


class PredictionSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Prediction
        fields = (
            'id',
            'username',
            'age',
            'sex',
            'bmi',
            'children',
            'smoker',
            'region',
            'predicted_charges',
            'created_at',
        )
