"""main URL Configuration

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/3.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib.staticfiles.urls import staticfiles_urlpatterns
from django.urls import path, re_path, include
from rest_framework.routers import DefaultRouter
from rest_framework_nested.routers import NestedSimpleRouter
from knox.views import LogoutView, LogoutAllView
from .views import (
    LoginView,
    UserViewSet,
    UserResetTokenViewSet
)
from .swagger import schema_view
from apps.registration.urls import urlpatterns as registers_urlpatterns
from apps.organisations.views import OrganisationViewSet
from apps.portal.views import home_view


router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'organisations', OrganisationViewSet, basename='organisation')

users_router = NestedSimpleRouter(router, r'users', lookup='user')
users_router.register(r'reset-tokens', UserResetTokenViewSet)

urlpatterns = [
    path('', home_view),
    path('api/v1/actions/login/', LoginView.as_view(), name='login'),
    path('api/v1/actions/logout/', LogoutView.as_view(), name='logout'),
    path('api/v1/actions/logout-all/', LogoutAllView.as_view(), name='logout-all'),
    path('api/v1/actions/', include(registers_urlpatterns)),
    path('api/v1/', include(router.urls)),
    path('api/v1/', include(users_router.urls)),
    re_path(r'^swagger(?P<format>\.json|\.yaml)$', schema_view.without_ui(cache_timeout=0), name='schema-json'),
    path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui')
] + staticfiles_urlpatterns()
