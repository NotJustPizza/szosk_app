from datetime import datetime, timedelta
from dateutil import tz
from functools import wraps
from .settings import USE_TZ, TIME_ZONE


def datetime_tomorrow() -> datetime:
    if USE_TZ:
        now = datetime.now(tz.gettz(TIME_ZONE))
    else:
        now = datetime.now()

    return now + timedelta(days=1)


def datetime_next_year() -> datetime:
    if USE_TZ:
        now = datetime.now(tz.gettz(TIME_ZONE))
    else:
        now = datetime.now()

    return now + timedelta(days=365)


def number_to_pesel(n):
    return str(n).zfill(11)


# Returns self.queryset when accessed via swagger in order to fix KeyError from missing self.kwargs
def swagger_fake_view_queryset_guard(method):
    @wraps(method)
    def new_method(self, *args, **kwargs):
        if getattr(self, 'swagger_fake_view', False):
            return self.queryset
        else:
            return method(self, *args, *kwargs)
    return new_method
