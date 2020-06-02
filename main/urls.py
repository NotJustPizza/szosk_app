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
from knox.views import LogoutView, LogoutAllView
from .routers import DefaultRouter, NestedSimpleRouter
from .views import (
    LoginView,
    ResetPasswordView,
    NewPasswordView,
    UserViewSet,
    OrganisationUserViewSet,
    UserResetTokenViewSet
)
from .swagger import schema_view
from apps.portal.views import home_view
from apps.registration.urls import urlpatterns as registers_urlpatterns
from apps.organisations.views import OrganisationViewSet, UserOrganisationViewSet
from apps.students.views import StudentProfileViewSet
from apps.instructors.views import InstructorProfileViewSet
from apps.drives.views import OrganisationDriveViewSet, InstructorDriveViewSet


router = DefaultRouter()

router.register(r'organisations', OrganisationViewSet, basename='organisation')
organisations_router = NestedSimpleRouter(router, r'organisations', lookup='organisation')
organisations_router.register(r'users', OrganisationUserViewSet)
organisations_router.register(r'drives', OrganisationDriveViewSet)

router.register(r'users', UserViewSet, basename='user')
users_router = NestedSimpleRouter(router, r'users', lookup='user')
users_router.register(r'reset-tokens', UserResetTokenViewSet)
users_router.register(r'organisations', UserOrganisationViewSet)
users_router.register(r'student_profiles', StudentProfileViewSet)
users_router.register(r'instructor_profiles', InstructorProfileViewSet)

router.register(r'instructor_profiles', InstructorProfileViewSet, basename='instructor')
instructor_router = NestedSimpleRouter(router, r'instructor_profiles', lookup='instructor')
instructor_router.register(r'drives', InstructorDriveViewSet)


urlpatterns = [
    path('', home_view),
    path('api/v1/actions/login/', LoginView.as_view(), name='login'),
    path('api/v1/actions/logout/', LogoutView.as_view(), name='logout'),
    path('api/v1/actions/logout-all/', LogoutAllView.as_view(), name='logout-all'),
    path('api/v1/actions/password/reset/', ResetPasswordView.as_view(), name='reset-password'),
    path('api/v1/actions/password/new/<uuid:token>', NewPasswordView.as_view(), name='reset-password'),
    path('api/v1/actions/', include(registers_urlpatterns)),
    path('api/v1/', include(router.urls)),
    path('api/v1/', include(organisations_router.urls)),
    path('api/v1/', include(users_router.urls)),
    path('api/v1/', include(instructor_router.urls)),
    re_path(r'^swagger(?P<format>\.json|\.yaml)$', schema_view.without_ui(cache_timeout=0), name='schema-json'),
    path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui')
] + staticfiles_urlpatterns()
