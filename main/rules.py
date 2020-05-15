from rules import predicate, always_false, always_true, is_superuser


@predicate
def is_not_none(user,  obj):
    return obj is not None


@predicate
def is_self(user,  obj):
    return user == obj


@predicate
def is_object_user(user, obj):
    return user == obj.user


@predicate
def is_organisation_owner(user,  obj):
    return obj.userorganisations.users.objects.get(user=user).is_owner


@predicate
def has_pesel_field_perm(user, obj, **options):
    return is_self | is_superuser


has_user_perm = is_not_none & (is_self | is_superuser)
has_token_perm = is_not_none & (is_object_user | is_superuser)

