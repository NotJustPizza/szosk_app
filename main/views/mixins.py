from rest_framework import status
from rest_framework.response import Response


class KwargsToContextViewSetMixin:
    # This is same as original except for passing context_kwargs to get_serializer()
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data, context_kwargs=kwargs)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)

        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    # This is same as original except for lines related to context_kwargs
    def get_serializer(self, *args, **kwargs):
        # We need to remove context_kwargs from normal kwargs to avoid compatibility issues
        context_kwargs = kwargs.pop('context_kwargs', None)
        serializer_class = self.get_serializer_class()
        kwargs['context'] = self.get_serializer_context()
        kwargs['context']['kwargs'] = context_kwargs

        return serializer_class(*args, **kwargs)
