from rules import predicate, always_false, always_true, is_superuser
from main.rules import is_not_none, is_not_authenticated, is_self_or_superuser


@predicate
def is_organisation_owner(user,  obj):
    if not hasattr(obj, 'users') or not hasattr(user, 'uuid'):
        return False
    return obj.users.get(id=user.uuid).is_owner


@predicate
def is_organisation_employee(user,  obj):

    return False

