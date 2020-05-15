from django.urls import path
from .views import RegisterStudentView, RegisterOwnerView

urlpatterns = [
    path('registers/student', RegisterStudentView.as_view(), name='register-user'),
    path('registers/owner', RegisterOwnerView.as_view(), name='register-owner'),
]
