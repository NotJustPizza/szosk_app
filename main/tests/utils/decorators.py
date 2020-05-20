import logging


def prevent_request_warnings(original_function):
    def new_function(*args, **kwargs):
        logger = logging.getLogger('django.request')
        prev_log_level = logger.getEffectiveLevel()

        logger.setLevel(logging.ERROR)
        original_function(*args, **kwargs)
        logger.setLevel(prev_log_level)

    return new_function
