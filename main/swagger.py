from rest_framework import permissions
from drf_yasg2.views import get_schema_view
from drf_yasg2 import openapi

# noinspection PyTypeChecker
schema_view = get_schema_view(
    openapi.Info(
        title="SZOSK API",
        default_version='v1',
        description="API used by our management system",
        terms_of_service="https://www.szosk.pl/en/terms",
        contact=openapi.Contact(email="admin@szosk.pl"),
        license=openapi.License(name="Apache 2.0 License"),
    ),
    public=False,
    permission_classes=(permissions.IsAdminUser,),
)
