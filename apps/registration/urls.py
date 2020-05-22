from django.urls import path
from .views import RegisterStudentView, RegisterEmployeeView, RegisterInstructorView, RegisterOwnerView

urlpatterns = [
    path('registers/student', RegisterStudentView.as_view(), name='register-user'),
    path('registers/employee', RegisterEmployeeView.as_view(), name='register-employee'),
    path('registers/instructor', RegisterInstructorView.as_view(), name='register-instructor'),
    path('registers/owner', RegisterOwnerView.as_view(), name='register-owner'),
]
