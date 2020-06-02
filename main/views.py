from django.db.models import QuerySet
from django.core.validators import ValidationError
from rest_framework import status
from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import View, APIView
from knox.views import LoginView as KnoxLoginView
from drf_yasg.utils import swagger_auto_schema
from .utils import swagger_fake_view_queryset_guard
from .auth import custom_login
from .permissions import (
    PermissionViewSetMixin
)
from .models import User, ResetToken
from .serializers import (
    UserSerializer,
    ResetPasswordSerializer,
    NewPasswordSerializer,
    ResetTokenSerializer,
    AuthTokenRequestSerializer,
    AuthTokenResponseSerializer,
)


class LoginView(KnoxLoginView):
    """
    Login using JSON to get auth token
    """
    permission_classes = (AllowAny,)

    @swagger_auto_schema(
        request_body=AuthTokenRequestSerializer,
        responses={
            200: AuthTokenResponseSerializer,
            400: "{'non_field_errors': ['Unable to log in with provided credentials.']}",
            403: "{'error': 'Maximum amount of tokens allowed per user exceeded.'}"
        }
    )
    def post(self, request: Request, format=None) -> View:
        serializer = AuthTokenRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        custom_login(request, user)
        return super(LoginView, self).post(request, format=None)


class ResetPasswordView(APIView):
    """
    Reset user password
    """
    serializer_class = ResetPasswordSerializer
    permission_classes = (AllowAny,)

    @swagger_auto_schema(
        request_body=ResetPasswordSerializer,
        responses={
            201: "{'message': 'Reset token sent.'}",
            400: "{'error': 'Unable to reset password. Check provided data.'}",
            403: "{'error': 'Maximum amount of attempts exceeded. Please try again later.'}"
        }
    )
    # TODO: Implement rate limit
    def post(self, request: Request, format=None):
        serializer = self.serializer_class(data=request.data)

        if serializer.is_valid():
            data = serializer.validated_data

            # Try to get user from provided data
            if 'email' in data:
                email = data['email']
                try:
                    user = User.objects.get(email=email)
                except User.DoesNotExist:
                    user = None
            elif 'pesel' in data:
                pesel = data['pesel']
                try:
                    user = User.objects.get(pesel=pesel)
                except User.DoesNotExist:
                    user = None
            else:
                user = None

            if user is not None:
                # Create new token and send it
                # TODO: Token sending
                token = ResetToken(user=user)
                token.save()

                return Response(
                    {'message': 'Reset token sent.'},
                    status.HTTP_201_CREATED
                )

        # We weren't able to get user using provided data or fields failed validation
        return Response(
            {'error': 'Unable to reset password. Check provided data.'},
            status.HTTP_400_BAD_REQUEST
        )


class NewPasswordView(APIView):
    serializer_class = NewPasswordSerializer
    permission_classes = (AllowAny,)

    @swagger_auto_schema(
        request_body=NewPasswordSerializer,
        responses={
            201: "{'message': 'Password updated successfully.'}",
            400: "{'error': 'Unable to set new password. Try different one.'}",
            404: "{'error': 'Your link is invalid or already expired.'}"
        }
    )
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data)

        if serializer.is_valid():
            try:
                user = ResetToken.objects.get(token=kwargs['token']).user
                user.set_password(serializer.validated_data['password'])
                user.save()
                return Response(
                    {'message': 'Password updated successfully.'},
                    status.HTTP_201_CREATED
                )
            except ResetToken.DoesNotExist:
                return Response(
                    {'error': 'Your link is invalid or already expired.'},
                    status.HTTP_404_NOT_FOUND
                )

        return Response(
            {'error': 'Unable to set new password. Try different one.'},
            status.HTTP_400_BAD_REQUEST
        )


class GuardedModelViewSet(PermissionViewSetMixin, ModelViewSet):
    # Disabled trace and options
    http_method_names = ['get', 'head', 'post', 'put', 'patch', 'delete']


class UserViewSet(GuardedModelViewSet):
    queryset = User.objects.none()
    serializer_class = UserSerializer
    permission_type_map_overrides = {'list': None}
    permission_classes_by_action_overrides = {'list': (IsAuthenticated,)}

    @swagger_fake_view_queryset_guard
    def get_queryset(self) -> QuerySet:
        user = self.request.user

        if user.is_superuser:
            return User.objects.all()

        return User.objects.filter(id=user.id)


class OrganisationUserViewSet(UserViewSet):
    @swagger_fake_view_queryset_guard
    def get_queryset(self) -> QuerySet:
        return User.objects.filter(user_organisation__organisation=self.kwargs['organisation_pk'])


class UserResetTokenViewSet(GuardedModelViewSet):
    queryset = ResetToken.objects.none()
    serializer_class = ResetTokenSerializer
    permission_type_map_overrides = {'list': None}
    permission_classes_by_action_overrides = {'list': (IsAuthenticated,)}

    @swagger_fake_view_queryset_guard
    def get_queryset(self) -> QuerySet:
        return ResetToken.objects.filter(user=self.kwargs['user_pk'])
