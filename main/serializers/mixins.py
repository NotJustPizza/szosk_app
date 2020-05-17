class UserPasswordSerializerMixin:
    def create(self, validated_data):
        user = super().create(validated_data)
        user.set_password(validated_data['password'])
        user.full_clean()
        user.save()
        return user

    def update(self, instance, validated_data):
        user = super().update(instance, validated_data)
        try:
            user.set_password(validated_data['password'])
            user.full_clean()
            user.save()
        except KeyError:
            pass
        return user


# In case of any problems feel free to rewrite it, it's so-so solution, but simple
class FieldsPerActionSerializerMixin:
    def get_field_names(self, declared_fields: dict, info):
        view = getattr(self, 'context', {}).get('view', None)
        action = getattr(view, 'action', None)
        action_fields = getattr(self.Meta, 'action_fields', None)
        meta_fields = getattr(self.Meta, 'fields', None)
        new_meta_fields = []
        new_declared_fields = declared_fields.copy()

        if action and action_fields:
            for key, fields in action_fields.items():
                if key == action:
                    new_meta_fields = fields
                    for declared_field in declared_fields:
                        if declared_field not in fields:
                            new_declared_fields.pop(declared_field)

            self.Meta.fields = new_meta_fields

        result = super().get_field_names(new_declared_fields, info)

        if action and action_fields:
            self.Meta.fields = meta_fields

        return result
