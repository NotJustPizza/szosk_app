from django.db import models
from main.serializers import BaseModelSerializer
from .models import Category


class CategorySerializer(BaseModelSerializer):
    name = models.CharField(max_length=4, unique=True)

    class Meta:
        model = Category
        fields = [
            'uuid',
            'name'
        ]
