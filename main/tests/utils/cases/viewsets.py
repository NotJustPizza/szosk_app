from .views import ViewTestCase


class ViewSetTestCase(ViewTestCase):
    default_actions = {
        'get': 'retrieve',
        'put': 'create',
        'post': 'update',
        'patch': 'partial_update',
        'delete': 'destroy'
    }

    @classmethod
    def view_request(cls, view_cls, request, override_actions=None):

        actions = cls.default_actions.copy()

        if override_actions is not None:
            for key, value in override_actions.items():
                actions[key] = value

        return super().view_request(view_cls, request, actions)
