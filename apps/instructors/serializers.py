from django.db import transaction
from rest_framework import serializers
from main.serializers import BaseModelSerializer
from apps.categories.models import Category
from apps.employees.models import EmployeeProfile
from .models import InstructorProfile


class InstructorProfileSerializer(BaseModelSerializer):
    employee = serializers.PrimaryKeyRelatedField(queryset=EmployeeProfile.objects.filter(user__is_active=True))
    categories = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Category.objects.filter(is_active=True)
    )

    @transaction.atomic
    def create(self, validated_data):
        categories = validated_data.pop('categories')
        instructor = super().create(validated_data)

        for category in categories:
            instructor.categories.add(category)

        return instructor

    @transaction.atomic
    def update(self, instance, validated_data):
        categories = validated_data.pop('categories')
        super().update(instance, validated_data)

        instance.categories.clear()

        for category in categories:
            instance.categories.add(category)

        return instance

    class Meta:
        model = InstructorProfile
        fields = [
            'employee',
            'irn',
            'categories'
        ]
