from flask import request

from web.common import to_response


def register_inventory_routes(app, inventory_service, auth_required):
    @app.route("/api/v1/inventory/<product_id>", methods=["GET"])
    @auth_required
    def get_inventory(product_id):
        return to_response(inventory_service.get_inventory(product_id))

    @app.route("/api/v1/inventory/inbound", methods=["POST"])
    @auth_required
    def inbound_inventory():
        return to_response(inventory_service.inbound(request.get_json() or {}))

    @app.route("/api/v1/inventory/adjust", methods=["POST"])
    @auth_required
    def adjust_inventory():
        return to_response(inventory_service.adjust(request.get_json() or {}))

