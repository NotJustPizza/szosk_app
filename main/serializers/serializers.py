from rest_framework import serializers
from rest_framework.authtoken.serializers import AuthTokenSerializer
from apps.employees.models import EmployeeProfile
from apps.instructors.models import InstructorProfile
from apps.students.models import StudentProfile
from ..models import  User, ResetToken
from ..validators import PeselValidator
from .base import BaseModelSerializer, BaseNestedModelSerializer


# Used by Swagger
class AuthTokenRequestSerializer(AuthTokenSerializer):
    pass


# Used by Swagger
class AuthTokenResponseSerializer(serializers.Serializer):
    user = serializers.UUIDField()
    expiry = serializers.DateTimeField()
    token = serializers.CharField(max_length=64, min_length=64)


class ResetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField(write_only=True, required=False)
    pesel = serializers.CharField(write_only=True, required=False, validators=[PeselValidator()])


class NewPasswordSerializer(serializers.Serializer):
    password = serializers.CharField(write_only=True)


class ResetTokenSerializer(BaseNestedModelSerializer):
    parent_lookup_kwargs = {
        'user_pk': 'user__id'
    }
    valid_by = serializers.ReadOnlyField()

    class Meta:
        model = ResetToken
        fields = [
            'uuid',
            'url',
            'valid_by',
            'user'
        ]


class UserSerializer(BaseModelSerializer):
    is_active = serializers.ReadOnlyField()
    reset_tokens = ResetTokenSerializer(many=True, read_only=True)
    student_profile = serializers.SerializerMethodField()
    employee_profile = serializers.SerializerMethodField()
    instructor_profile = serializers.SerializerMethodField()

    def get_student_profile(self, obj):
        try:
            return obj.student.uuid
        except StudentProfile.DoesNotExist:
            return None

    def get_employee_profile(self, obj):
        try:
            return obj.employee.uuid
        except EmployeeProfile.DoesNotExist:
            return None

    def get_instructor_profile(self, obj):
        try:
            return obj.employee.instructor.uuid
        except (EmployeeProfile.DoesNotExist, InstructorProfile.DoesNotExist):
            return None

    class Meta:
        model = User
        fields = [
            'uuid',
            'url',
            'pesel',
            'name',
            'surname',
            'email',
            'phone',
            'is_active',
            'reset_tokens',
            'student_profile',
            'employee_profile',
            'instructor_profile'
        ]
