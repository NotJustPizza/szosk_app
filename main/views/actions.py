from django.core.mail import send_mail
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import View, APIView
from knox.views import LoginView as KnoxLoginView
from drf_yasg2.utils import swagger_auto_schema
from .. import serializers
from ..auth import custom_login
from ..models import User, ResetToken
from ..settings import EMAIL_ADMIN_FROM


class LoginView(KnoxLoginView):
    """
    Login using JSON to get auth token
    """
    permission_classes = (AllowAny,)

    @swagger_auto_schema(
        request_body=serializers.AuthTokenRequestSerializer,
        responses={
            200: serializers.AuthTokenResponseSerializer,
            400: "{'non_field_errors': ['Unable to log in with provided credentials.']}",
            403: "{'error': 'Maximum amount of tokens allowed per user exceeded.'}"
        }
    )
    def post(self, request: Request, format=None) -> View:
        serializer = serializers.AuthTokenRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        custom_login(request, user)
        return super().post(request, format=None)

    # Replaces user object by uuid and ensures that it's always returned
    def get_post_response_data(self, request, token, instance):
        data = super().get_post_response_data(request, token, instance)
        data['user'] = request.user.uuid
        return data


class ResetPasswordView(APIView):
    """
    Reset user password
    """
    serializer_class = serializers.ResetPasswordSerializer
    permission_classes = (AllowAny,)

    @swagger_auto_schema(
        request_body=serializers.ResetPasswordSerializer,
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
                token = ResetToken(user=user)
                token.save()

                send_mail(
                    'Password reset request for SZOSK',
                    f'In order to reset your password please visit: https://portal.szosk.pl/#/noweHaslo/{token.token}',
                    EMAIL_ADMIN_FROM,
                    [user.email],
                    fail_silently=False
                )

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
    serializer_class = serializers.NewPasswordSerializer
    permission_classes = (AllowAny,)

    @swagger_auto_schema(
        request_body=serializers.NewPasswordSerializer,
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
