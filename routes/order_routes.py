from flask import request

from web.common import to_response


def register_order_routes(app, order_service, auth_required):
    @app.route("/api/v1/orders/place", methods=["POST"])
    @auth_required
    def place_order():
        return to_response(order_service.place_order(request.current_user_id, request.get_json() or {}))

    @app.route("/api/v1/orders", methods=["GET"])
    @auth_required
    def list_orders():
        return to_response(order_service.list_orders(request.current_user_id))

    @app.route("/api/v1/orders/<order_id>", methods=["GET"])
    @auth_required
    def get_order(order_id):
        return to_response(order_service.get_order(request.current_user_id, order_id))

    @app.route("/api/v1/orders/<order_id>/status", methods=["PUT"])
    @auth_required
    def update_order_status(order_id):
        return to_response(order_service.update_status(request.current_user_id, order_id, request.get_json() or {}))

    @app.route("/api/v1/orders/<order_id>", methods=["DELETE"])
    @auth_required
    def delete_order(order_id):
        return to_response(order_service.delete_order(request.current_user_id, order_id))

