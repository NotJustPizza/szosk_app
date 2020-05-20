from rules import predicate, always_false, always_true, is_superuser, is_authenticated


@predicate
def is_not_none(user,  obj):
    return obj is not None


@predicate
def is_none(user, obj):
    return obj is None


@predicate
def is_not_authenticated(user, obj):
    return not is_authenticated(user)


@predicate
def is_self(user,  obj):
    return user == obj


@predicate
def is_object_user(user, obj):
    if not hasattr(obj, 'user'):
        return False
    return user == obj.user


is_self_or_superuser = is_not_none & (is_self | is_superuser)

has_token_perm = is_not_none & (is_object_user | is_superuser)

