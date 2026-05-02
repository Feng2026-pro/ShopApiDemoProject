from flask import request

from web.common import to_response


def register_product_routes(app, product_service, auth_required):
    @app.route("/api/v1/products", methods=["GET"])
    @auth_required
    def list_products():
        return to_response(product_service.list_products())

    @app.route("/api/v1/products", methods=["POST"])
    @auth_required
    def create_product():
        return to_response(product_service.create_product(request.get_json() or {}))

    @app.route("/api/v1/products/<product_id>", methods=["GET"])
    @auth_required
    def get_product(product_id):
        return to_response(product_service.get_product(product_id))

    @app.route("/api/v1/products/<product_id>", methods=["PUT"])
    @auth_required
    def update_product(product_id):
        return to_response(product_service.update_product(product_id, request.get_json() or {}))

    @app.route("/api/v1/products/<product_id>", methods=["DELETE"])
    @auth_required
    def delete_product(product_id):
        return to_response(product_service.delete_product(product_id))

