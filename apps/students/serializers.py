import datetime
from django.db.models import Sum
from rest_framework import serializers
from main.serializers import BaseModelSerializer
from main.models import User
from .models import StudentProfile


class StudentProfileSerializer(BaseModelSerializer):
    drive_hours = serializers.SerializerMethodField(read_only=True)
    drive_hours_limit = serializers.SerializerMethodField(read_only=True)
    user = serializers.PrimaryKeyRelatedField(queryset=User.objects.all())

    def get_drive_hours(self, obj: StudentProfile):
        drives = obj.drive_set.all()
        td = datetime.timedelta(0)

        for drive in drives:
            td += drive.end_date - drive.start_date

        return td.seconds//3600

    def get_drive_hours_limit(self, obj: StudentProfile):
        limit = obj.billing_set.aggregate(Sum('drive_hours'))['drive_hours__sum']

        if limit is None:
            return 0

        return limit

    class Meta:
        model = StudentProfile
        fields = [
            'uuid',
            'pkk',
            'user',
            'drive_hours',
            'drive_hours_limit'
        ]
