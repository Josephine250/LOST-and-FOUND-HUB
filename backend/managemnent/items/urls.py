from django.urls import path
from . import views

urlpatterns = [
    # Login/Register Gate
    path('auth/', views.auth_user, name='auth_user'),
    
    # Item Management
    path('items/', views.ItemListCreateView.as_view(), name='item_list_create'),
    
    # Algorithm & Cleanup
    path('items/<int:item_id>/matches/', views.get_item_matches, name='item_matches'),
    path('items/<int:item_id>/recovered/', views.remove_recovered_item, name='remove_item_and_user'),
]