from datetime import datetime, timedelta
from dateutil import tz
from .settings import USE_TZ, TIME_ZONE


def datetime_tomorrow() -> datetime:
    if USE_TZ:
        now = datetime.now(tz.gettz(TIME_ZONE))
    else:
        now = datetime.now()

    return now + timedelta(days=1)


def number_to_pesel(n):
    return str(n).zfill(11)
