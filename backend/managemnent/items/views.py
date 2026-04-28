from django.contrib.auth.models import User
from django.db.models import Q
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAuthenticatedOrReadOnly

from .models import Item, Notification
from .serializers import ItemSerializer

# --- AUTHENTICATION: LOGIN OR REGISTER ---
@api_view(['POST'])
@permission_classes([AllowAny])
def auth_user(request):
    username = request.data.get('username')
    password = request.data.get('password')
    email = request.data.get('email')
    mode = request.data.get('mode', 'login')

    if mode == 'register':
        # Check if username already exists
        if User.objects.filter(username=username).exists():
            return Response({"error": "Username already taken. Please choose another or sign in."}, status=status.HTTP_400_BAD_REQUEST)
        
        # Create new user
        user = User.objects.create_user(username=username, email=email, password=password)
        created = True
    else:
        # Login mode
        try:
            user = User.objects.get(username=username)
            if not user.check_password(password):
                return Response({"error": "Incorrect password. Please try again."}, status=status.HTTP_400_BAD_REQUEST)
            created = False
        except User.DoesNotExist:
            return Response({"error": "Account not found. Would you like to register instead?"}, status=status.HTTP_404_NOT_FOUND)

    token, _ = Token.objects.get_or_create(user=user)
    return Response({
        "token": token.key,
        "username": user.username,
        "email": user.email,
        "is_new_user": created
    })

# --- ITEM LISTING & REPORTING ---
class ItemListCreateView(generics.ListCreateAPIView):
    """
    List all items publicly (GET), 
    but require authentication to report an item (POST).
    """
    queryset = Item.objects.all().order_by('-created_at')
    serializer_class = ItemSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def perform_create(self, serializer):
        # Automatically link the item to the logged-in user
        serializer.save(user=self.request.user)

# --- MATCHING ALGORITHM ---
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_item_matches(request, item_id):
    try:
        # Only allow the owner of the item to see matches
        user_item = Item.objects.get(id=item_id, user=request.user)
        
        # Match if: opposite status (Lost vs Found) AND same category
        matches = Item.objects.filter(
            category=user_item.category,
            is_found=not user_item.is_found
        ).exclude(id=item_id).order_by('-created_at')[:5]
        
        serializer = ItemSerializer(matches, many=True)
        return Response(serializer.data)
    except Item.DoesNotExist:
        return Response({"error": "Item not found or unauthorized"}, status=status.HTTP_404_NOT_FOUND)

# --- CLEANUP: REMOVE ITEM & USER ---
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_recovered_item(request, item_id):
    """
    When an item is found, delete the item and 
    optionally the user account as requested.
    """
    try:
        # Verify the item belongs to the user before deleting
        item = Item.objects.get(id=item_id, user=request.user)
        user = request.user
        
        # 1. Remove the item
        item.delete()
        
        # 2. Remove the user (Django CASCADE will handle associated data)
        user.delete() 
        
        return Response({"message": "Item recovered. Account and data successfully wiped."})
    except Item.DoesNotExist:
        return Response({"error": "Item not found or unauthorized"}, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)