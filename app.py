"""Demo API app entry with layered modules."""

import os

from flask import Flask
from flask_cors import CORS

from routes.auth_routes import register_auth_routes
from routes.inventory_routes import register_inventory_routes
from routes.order_routes import register_order_routes
from routes.product_routes import register_product_routes
from routes.user_routes import register_user_routes
from services.inventory_service import InventoryService
from services.order_service import OrderService
from services.product_service import ProductService
from services.user_service import UserService
from db import init_db
from storage import (
    TOKENS,
    init_demo_catalog,
    init_demo_users,
)
from web.auth import require_auth

app = Flask(__name__)
app.config["SECRET_KEY"] = "demo-secret"

# CORS configuration
CORS(app, origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"], supports_credentials=True)

# Services
user_service = UserService(TOKENS)
product_service = ProductService()
inventory_service = InventoryService()
order_service = OrderService()

# Seed data
init_db()
init_demo_users()
init_demo_catalog()

# Web auth decorator factory
auth_required = require_auth(user_service)

# Route registration
register_auth_routes(app, user_service)
register_user_routes(app, user_service, auth_required)
register_product_routes(app, product_service, auth_required)
register_inventory_routes(app, inventory_service, auth_required)
register_order_routes(app, order_service, auth_required)


if __name__ == "__main__":
    port = int(os.environ.get("DEMO_PORT", "11011"))
    app.run(host="0.0.0.0", port=port, debug=True)
