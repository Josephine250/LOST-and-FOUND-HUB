from rest_framework import serializers
from .models import Item


class ItemSerializer(serializers.ModelSerializer):
    # Expose the reporter's username in the API response (read-only)
    reported_by = serializers.ReadOnlyField(source='user.username')

    class Meta:
        model = Item
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'is_recovered']