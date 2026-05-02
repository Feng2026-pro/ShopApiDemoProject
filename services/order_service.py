import uuid

from sqlalchemy.orm import joinedload

from db import get_session
from models import Inventory, Order, OrderItem, Product


class OrderService:
    def __init__(self):
        pass

    def place_order(self, user_id: str, body: dict):
        items = body.get("items")
        if not isinstance(items, list) or not items:
            return 400, "items 必填且必须是非空数组", None, 400

        with get_session() as session:
            normalized_items = []
            amount = 0.0
            for i, one in enumerate(items):
                if not isinstance(one, dict):
                    return 400, f"items[{i}] 必须是对象", None, 400
                product_id = (one.get("productId") or "").strip()
                qty_raw = one.get("quantity")
                if not product_id or qty_raw is None:
                    return 400, f"items[{i}] 的 productId 和 quantity 必填", None, 400
                p = session.query(Product).filter(Product.id == product_id).first()
                if not p:
                    return 404, f"商品不存在: {product_id}", None, 404
                if p.status != "ACTIVE":
                    return 400, f"商品不可下单: {product_id}", None, 400
                try:
                    qty = int(qty_raw)
                except (TypeError, ValueError):
                    return 400, f"items[{i}] 的 quantity 必须是整数", None, 400
                if qty <= 0:
                    return 400, f"items[{i}] 的 quantity 必须大于 0", None, 400
                inv = session.query(Inventory).filter(Inventory.product_id == product_id).first()
                if not inv or inv.stock < qty:
                    return 400, f"库存不足: {product_id}", None, 400
                line_amount = float(p.price) * qty
                normalized_items.append(
                    {
                        "productId": product_id,
                        "productName": p.name,
                        "price": float(p.price),
                        "quantity": qty,
                        "lineAmount": line_amount,
                    }
                )
                amount += line_amount

            for one in normalized_items:
                inv = session.query(Inventory).filter(Inventory.product_id == one["productId"]).first()
                inv.stock -= one["quantity"]
                inv.reserved += one["quantity"]

            order_id = str(uuid.uuid4())
            order = Order(
                id=order_id,
                user_id=user_id,
                status="CREATED",
                amount=round(amount, 2),
                restocked=False,
            )
            session.add(order)
            session.flush()
            for one in normalized_items:
                session.add(
                    OrderItem(
                        order_id=order_id,
                        product_id=one["productId"],
                        product_name=one["productName"],
                        price=one["price"],
                        quantity=one["quantity"],
                        line_amount=one["lineAmount"],
                    )
                )

            return (
                200,
                "success",
                {
                    "id": order_id,
                    "userId": user_id,
                    "status": "CREATED",
                    "items": normalized_items,
                    "amount": round(amount, 2),
                    "restocked": False,
                },
                200,
            )

    def list_orders(self, user_id: str):
        with get_session() as session:
            rows = (
                session.query(Order)
                .options(joinedload(Order.items))
                .filter(Order.user_id == user_id)
                .all()
            )
            items = [self._serialize_order(o) for o in rows]
            return 200, "success", {"list": items, "total": len(items)}, 200

    def get_order(self, user_id: str, order_id: str):
        with get_session() as session:
            o = (
                session.query(Order)
                .options(joinedload(Order.items))
                .filter(Order.id == order_id)
                .first()
            )
            if not o:
                return 404, "订单不存在", None, 404
            if o.user_id != user_id:
                return 401, "无权访问该订单", None, 401
            return 200, "success", self._serialize_order(o), 200

    def update_status(self, user_id: str, order_id: str, body: dict):
        with get_session() as session:
            o = (
                session.query(Order)
                .options(joinedload(Order.items))
                .filter(Order.id == order_id)
                .first()
            )
            if not o:
                return 404, "订单不存在", None, 404
            if o.user_id != user_id:
                return 401, "无权操作该订单", None, 401
            status = (body.get("status") or "").strip().upper()
            if status not in {"PAID", "CANCELLED", "DONE"}:
                return 400, "status 仅支持 PAID/CANCELLED/DONE", None, 400

            if status == "CANCELLED" and not o.restocked:
                for one in o.items:
                    inv = session.query(Inventory).filter(Inventory.product_id == one.product_id).first()
                    if not inv:
                        inv = Inventory(product_id=one.product_id, stock=0, reserved=0)
                        session.add(inv)
                        session.flush()
                    inv.stock += int(one.quantity)
                    inv.reserved = max(0, int(inv.reserved) - int(one.quantity))
                o.restocked = True

            o.status = status
            return 200, "success", self._serialize_order(o), 200

    def delete_order(self, user_id: str, order_id: str):
        with get_session() as session:
            o = session.query(Order).filter(Order.id == order_id).first()
            if not o:
                return 404, "订单不存在", None, 404
            if o.user_id != user_id:
                return 401, "无权操作该订单", None, 401
            if o.status not in {"CANCELLED", "DONE"}:
                return 400, "仅 CANCELLED 或 DONE 状态可删除", None, 400
            session.delete(o)
            return 200, "success", None, 200

    def _serialize_order(self, order: Order):
        return {
            "id": order.id,
            "userId": order.user_id,
            "status": order.status,
            "items": [
                {
                    "productId": i.product_id,
                    "productName": i.product_name,
                    "price": float(i.price),
                    "quantity": int(i.quantity),
                    "lineAmount": float(i.line_amount),
                }
                for i in order.items
            ],
            "amount": round(float(order.amount), 2),
            "restocked": bool(order.restocked),
        }

