from flask import request

from web.common import to_response


def register_auth_routes(app, user_service):
    @app.route("/auth/login", methods=["POST"])
    def login():
        return to_response(user_service.login(request.get_json() or {}))

