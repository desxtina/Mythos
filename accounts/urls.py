from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import signup_view, login_view, logout_view, me_view, profile_view, change_password_view, whoami, csrf_token_view

urlpatterns = [
    path("signup/", signup_view),
    path("login/", login_view, name='login'),
    path("logout/", logout_view),
    path("me/", me_view),
    path("profile/", profile_view, name="profile"),
    path("password/", change_password_view, name="change_password"),
    path("whoami/", whoami, name="whoami"),
    path("csrf/", csrf_token_view, name="csrf_token"),
]

