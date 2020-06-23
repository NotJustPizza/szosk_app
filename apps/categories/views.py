from rest_framework.permissions import AllowAny
from main.views import GuardedModelViewSet
from .serializers import CategorySerializer
from .filters import CategoryFilter
from .models import Category


class CategoryViewSet(GuardedModelViewSet):
    model = Category
    queryset = Category.objects.none()
    serializer_class = CategorySerializer
    filter_class = CategoryFilter
    permission_classes_by_action_overrides = {'list': (AllowAny,)}

    def get_queryset(self):
        return self.model.objects.filter(is_active=True)
