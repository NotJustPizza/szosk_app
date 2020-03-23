from django.contrib.sessions.middleware import SessionMiddleware


# Disable session at all
class CustomSessionMiddleware(SessionMiddleware):
    def process_request(self, request):
        return

    def process_response(self, request, response):
        return response
