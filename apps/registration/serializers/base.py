from .mixins import UserOrganisationSerializerMixin
from main.serializers import UserPasswordSerializerMixin, BaseModelSerializer


class BaseProfileSerializer(
    UserPasswordSerializerMixin,
    UserOrganisationSerializerMixin,
    BaseModelSerializer
):
    pass
