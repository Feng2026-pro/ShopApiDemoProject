from flask import redirect, render_template


def register_ui_routes(app):
    @app.route("/", methods=["GET"])
    def home():
        return redirect("/ui/login")

    @app.route("/ui/login", methods=["GET"])
    def ui_login():
        return render_template("login.html")

    @app.route("/ui", methods=["GET"])
    def ui_dashboard():
        return render_template("dashboard.html")
