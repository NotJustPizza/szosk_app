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
from django.urls import path, include
from django.conf import settings
from rest_framework import routers
<<<<<<< HEAD
from knox.views import LoginView, LogoutAllView
from .views import LoginView, PermissionViewSet, ContentTypeViewSet, UserViewSet
=======
from .views import PermissionViewSet, ContentTypeViewSet, UserViewSet
from apps.portal.views import home_view
>>>>>>> master

router = routers.DefaultRouter()
router.register(r'content_type', ContentTypeViewSet)
router.register(r'permission', PermissionViewSet)
router.register(r'user', UserViewSet)

urlpatterns = [
    path('', home_view),
    path('api/v1/login/', LoginView.as_view(), name='login'),
    path('api/v1/logout/', LoginView.as_view(), name='logout'),
    path('api/v1/logout/all', LogoutAllView.as_view(), name='logout_all'),
    path('api/v1/', include(router.urls)),
] + staticfiles_urlpatterns()


if settings.DEBUG:
    import debug_toolbar
    urlpatterns = [
        path('__debug__/', include(debug_toolbar.urls)),
    ] + urlpatterns
