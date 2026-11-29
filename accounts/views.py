from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import authenticate, login, update_session_auth_hash
from django.contrib.auth import logout as auth_logout
from django.views.decorators.cache import never_cache

from django.contrib.auth.models import User

from django.middleware.csrf import get_token

from django.http import JsonResponse

from .serializers import SignupSerializer, ProfileUpdateSerializer, PasswordChangeSerializer
from .models import Profile
import random

baseURL = '127.0.0.1:8000'

def random_readable_color():
    def channel():
        return random.randint(80, 200)

    return "#{:02x}{:02x}{:02x}".format(channel(), channel(), channel())


@api_view(["POST"])
@permission_classes([AllowAny])
def signup_view(request):
    serializer = SignupSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # 1. Create user
    user = serializer.save()

    # 2. Create profile explicitly
    Profile.objects.create(
        user=user,
        role="user",  # explicitly set
        profile_color=random_readable_color(),
    )

    return Response(
        {
            "id": user.id,
            "username": user.username,
        },
        status=status.HTTP_201_CREATED,
    )

@api_view(["POST", "Get"])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get("username")
    password = request.data.get("password")

    user = authenticate(request, username=username, password=password)
    if user is None:
        return Response({"detail": "Invalid username or password"}, status=status.HTTP_400_BAD_REQUEST)

    login(request, user)

    p = user.profile
    return Response({
        "id": user.id,
        "username": user.username,
        "role": p.role,
        "profile_color": str(p.profile_color),
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
@never_cache
def logout_view(request):
    """Properly log out and clear session"""
    request.session.flush()
    
    auth_logout(request)
    
    request.session.create()
    
    response = Response({"detail": "Logged out"})
    
    response.delete_cookie(
        'sessionid',
        path='/',
        domain=None,
        samesite='Lax'
    )
    
    response.delete_cookie('csrftoken')
    
    return response


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me_view(request):
    p = request.user.profile
    return Response({
        "id": request.user.id,
        "username": request.user.username,
        "role": p.role,
        "profile_color": str(p.profile_color),
    })



@api_view(["GET", "PUT"])
@permission_classes([IsAuthenticated])
def profile_view(request):
    """
    GET: return profile/user fields (password never returned)
    PUT: update username/first_name/last_name/email (all required, not empty)
    """
    user = request.user
    p = user.profile

    if request.method == "GET":
        return Response({
            "username": user.username or "",
            "first_name": user.first_name or "",
            "last_name": user.last_name or "",
            "email": user.email or "",
            "role": p.role,
            "profile_color": str(p.profile_color),
        })

    serializer = ProfileUpdateSerializer(data=request.data, context={"request": request})
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    data = serializer.validated_data

    user.username = data["username"]
    user.first_name = data["first_name"]
    user.last_name = data["last_name"]
    user.email = data["email"]
    user.save()

    return Response({
        "username": user.username,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "email": user.email,
        "role": p.role,
        "profile_color": str(p.profile_color),
    })


@permission_classes([IsAuthenticated])
def change_password_view(request):
    """
    Requires:
      current_password
      new_password1
      new_password2
    """
    serializer = PasswordChangeSerializer(data=request.data, context={"request": request})
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    new_pw = serializer.validated_data["new_password1"]
    request.user.set_password(new_pw)
    request.user.save()

    # keep session valid after password change
    update_session_auth_hash(request, request.user)

    return Response({"detail": "Password updated."})


def whoami(request):
    return JsonResponse({
        "is_authenticated": request.user.is_authenticated,
        "user": getattr(request.user, "username", None),
        "session_key" : request.session.session_key,

    })


@api_view(["GET"])
@permission_classes([AllowAny])
def csrf_token_view(request):
    """Get CSRF token for React app"""
    token = get_token(request)
    return JsonResponse({'csrfToken': token})

