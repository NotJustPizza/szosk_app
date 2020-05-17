from rest_framework import serializers
from rest_framework_nested import serializers as nested_serializers
from field_permissions.api.rest_framework import FieldPermissionSerializerMixin
from .mixins import FieldsPerActionSerializerMixin


class BaseModelSerializer(
    FieldPermissionSerializerMixin,
    FieldsPerActionSerializerMixin,
    serializers.HyperlinkedModelSerializer
):
    uuid = serializers.ReadOnlyField()


class BaseNestedModelSerializer(
    FieldPermissionSerializerMixin,
    FieldsPerActionSerializerMixin,
    nested_serializers.NestedHyperlinkedModelSerializer
):
    uuid = serializers.ReadOnlyField()
