from rest_framework.request import Request
from django.db.models import Model


def custom_login(request: Request, user: Model, remember: bool = False) -> None:
    assert not remember
    request.user = user
