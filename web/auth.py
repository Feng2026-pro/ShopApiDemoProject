from functools import wraps

from flask import request

from web.common import to_response


def require_auth(user_service):
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            user_id, err = user_service.authenticate_token(request.headers.get("Authorization"))
            if err:
                return to_response(err)
            request.current_user_id = user_id
            return f(*args, **kwargs)

        return decorated

    return decorator
