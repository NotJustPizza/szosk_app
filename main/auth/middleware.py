from django.contrib.auth.middleware import AuthenticationMiddleware
from django.contrib.auth.models import AnonymousUser


class CustomAuthenticationMiddleware(AuthenticationMiddleware):
    def process_request(self, request):
        if hasattr(request, "session"):
            return super(CustomAuthenticationMiddleware, self).process_request(request)

        request.user = AnonymousUser()

