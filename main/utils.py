from datetime import datetime, timedelta
from .settings import USE_TZ, TIME_ZONE


def datetime_tomorrow():
    if USE_TZ:
        now = datetime.now(TIME_ZONE)
    else:
        now = datetime.now()

    return now + timedelta(days=1)
