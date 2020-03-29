import rules


@rules.predicate
def is_not_none(user, obj):
    return obj is not None


@rules.predicate
def is_admin(user, obj):
    return user.is_superuser


@rules.predicate
def is_self(user, obj):
    return user.pesel == obj.pesel


@rules.predicate
def is_organisation_owner(user, obj):
    return obj.userorganisations.users.objects.get(user=user).is_owner


@rules.predicate
def is_false(user, obj):
    return False


has_user_perm = is_not_none & (is_self | is_admin | is_organisation_owner)
