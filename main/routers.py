from rest_framework import routers
from rest_framework_nested import routers as nested_routers
from rest_framework import viewsets, mixins


# Workarounds for improperly supported head action
# https://github.com/encode/django-rest-framework/issues/6196
class HeadMappingMixin:
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for route in self.routes:
            if hasattr(route, 'mapping') and 'get' in route.mapping and 'head' not in route.mapping:
                route.mapping['head'] = route.mapping['get']

    def _get_dynamic_route(self, route, action):
        result = super()._get_dynamic_route(route, action) # noqa
        if 'get' in result.mapping and 'head' not in result.mapping:
            result.mapping['head'] = result.mapping['get']
        return result


class DefaultRouter(HeadMappingMixin, routers.DefaultRouter):
    pass


class NestedSimpleRouter(HeadMappingMixin, nested_routers.NestedSimpleRouter):
    pass
