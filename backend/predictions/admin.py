from django.contrib import admin

from .models import Prediction


@admin.register(Prediction)
class PredictionAdmin(admin.ModelAdmin):
    list_display = (
        'user',
        'age',
        'sex',
        'bmi',
        'children',
        'smoker',
        'region',
        'predicted_charges',
        'created_at',
    )
    list_filter = ('sex', 'smoker', 'region')
    search_fields = ('user__username',)
