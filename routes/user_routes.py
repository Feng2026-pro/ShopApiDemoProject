from flask import request

from web.common import to_response


def register_user_routes(app, user_service, auth_required):
    @app.route("/api/v1/user", methods=["GET"])
    @auth_required
    def get_current_user():
        return to_response(user_service.get_current_user(request.current_user_id))

    @app.route("/api/v1/users", methods=["GET"])
    @auth_required
    def list_users():
        return to_response(user_service.list_users())

    @app.route("/api/v1/users", methods=["POST"])
    @auth_required
    def create_user():
        return to_response(user_service.create_user(request.get_json() or {}))

    @app.route("/api/v1/users/<user_id>", methods=["GET"])
    @auth_required
    def get_user(user_id):
        return to_response(user_service.get_user(user_id))

    @app.route("/api/v1/users/<user_id>", methods=["PUT"])
    @auth_required
    def update_user(user_id):
        return to_response(user_service.update_user(user_id, request.get_json() or {}))

    @app.route("/api/v1/users/<user_id>", methods=["DELETE"])
    @auth_required
    def delete_user(user_id):
        return to_response(user_service.delete_user(user_id))

