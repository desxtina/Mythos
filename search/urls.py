from django.urls import path
from . import views

urlpatterns = [
    path('query/', views.search_api, name='search_query'),
]
