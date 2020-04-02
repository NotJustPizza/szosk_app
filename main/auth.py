def custom_login(request, user, remember=False):
    assert not remember
    request.user = user
