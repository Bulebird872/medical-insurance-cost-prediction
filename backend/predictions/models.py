from django.conf import settings
from django.db import models


class Prediction(models.Model):
    SEX_CHOICES = [('male', 'Male'), ('female', 'Female')]
    SMOKER_CHOICES = [('yes', 'Yes'), ('no', 'No')]
    REGION_CHOICES = [
        ('northeast', 'Northeast'),
        ('northwest', 'Northwest'),
        ('southeast', 'Southeast'),
        ('southwest', 'Southwest'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='predictions',
    )
    age = models.PositiveIntegerField()
    sex = models.CharField(max_length=6, choices=SEX_CHOICES)
    bmi = models.FloatField()
    children = models.PositiveIntegerField()
    smoker = models.CharField(max_length=3, choices=SMOKER_CHOICES)
    region = models.CharField(max_length=9, choices=REGION_CHOICES)
    predicted_charges = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.username}: ${self.predicted_charges:,.2f}'
