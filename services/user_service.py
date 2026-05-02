import uuid

from db import get_session
from models import User


class UserService:
    def __init__(self, tokens: dict[str, str]):
        self.tokens = tokens

    def login(self, body: dict):
        username = (body.get("username") or "").strip()
        password = (body.get("password") or "").strip()
        if not username or not password:
            return 400, "用户名和密码必填", None, 400
        with get_session() as session:
            user = session.query(User).filter(User.username == username).first()
            if user and user.password == password:
                token = str(uuid.uuid4())
                self.tokens[token] = user.id
                return 200, "success", {"token": token, "userId": user.id}, 200
        return 401, "用户名或密码错误", None, 401

    def authenticate_token(self, auth_header: str):
        if not auth_header or not auth_header.startswith("Bearer "):
            return None, (401, "未授权", None, 401)
        token = auth_header[7:]
        user_id = self.tokens.get(token)
        if not user_id:
            return None, (401, "token 无效", None, 401)
        with get_session() as session:
            if not session.query(User.id).filter(User.id == user_id).first():
                return None, (401, "token 无效", None, 401)
        return user_id, None

    def get_current_user(self, user_id: str):
        with get_session() as session:
            u = session.query(User).filter(User.id == user_id).first()
            if not u:
                return 404, "用户不存在", None, 404
            return 200, "success", {"userId": u.id, "username": u.username, "email": u.email}, 200

    def list_users(self):
        with get_session() as session:
            users = session.query(User).all()
            items = [{"id": u.id, "username": u.username, "email": u.email} for u in users]
            return 200, "success", {"list": items, "total": len(items)}, 200

    def create_user(self, body: dict):
        username = body.get("username")
        password = body.get("password")
        email = body.get("email", "")
        if not username or not password:
            return 400, "username 和 password 必填", None, 400
        with get_session() as session:
            if session.query(User.id).filter(User.username == username).first():
                return 400, "用户名已存在", None, 400
            uid = str(uuid.uuid4())
            user = User(id=uid, username=username, password=password, email=email)
            session.add(user)
            return 200, "success", {"id": uid, "username": username, "email": email}, 200

    def get_user(self, user_id: str):
        with get_session() as session:
            u = session.query(User).filter(User.id == user_id).first()
            if not u:
                return 404, "用户不存在", None, 404
            return 200, "success", {"id": u.id, "username": u.username, "email": u.email}, 200

    def update_user(self, user_id: str, body: dict):
        with get_session() as session:
            u = session.query(User).filter(User.id == user_id).first()
            if not u:
                return 404, "用户不存在", None, 404
            if "email" in body:
                u.email = body["email"]
            if "password" in body:
                u.password = body["password"]
            return 200, "success", {"id": u.id, "username": u.username, "email": u.email}, 200

    def delete_user(self, user_id: str):
        with get_session() as session:
            u = session.query(User).filter(User.id == user_id).first()
            if not u:
                return 404, "用户不存在", None, 404
            session.delete(u)
        for t, uid in list(self.tokens.items()):
            if uid == user_id:
                del self.tokens[t]
                break
        return 200, "success", None, 200

