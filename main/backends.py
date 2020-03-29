from django.contrib.auth.backends import ModelBackend


class CustomModelBackend(ModelBackend):

    # Skip group permissions checking
    def get_group_permissions(self, user_obj, obj=None):
        return set()

