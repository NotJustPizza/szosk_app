from rules import predicate, always_false, always_true


@predicate
def is_not_none(user,  obj):
    return obj is not None


@predicate
def is_admin(user,  obj):
    return user.is_superuser


@predicate
def is_self(user,  obj):
    return user.pesel == obj.pesel


@predicate
def is_organisation_owner(user,  obj):
    return obj.userorganisations.users.objects.get(user=user).is_owner


has_user_perm = is_not_none & (is_self | is_admin | is_organisation_owner)
