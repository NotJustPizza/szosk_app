from django.contrib.auth import login


def custom_login(request, user, remember=False):
    if not hasattr(request, "session"):
        assert not remember
        request.user = user
        return

    login(request, user)

    request.session.set_expiry(None if remember else 0)
