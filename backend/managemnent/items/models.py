from django.db import models
from django.contrib.auth.models import User

class Item(models.Model):
    # CATEGORY CHOICES
    CATEGORIES = [
        ('electronics', 'Electronics'),
        ('documents', 'Documents'),
        ('pets', 'Pets'),
        ('keys', 'Keys'),
        ('clothing', 'Clothing'),
        ('others', 'Others'),
    ]

    # Who reported it (Built-in User)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='items')
    
    # Item Details
    title = models.CharField(max_length=200, help_text="e.g., iPhone 13 or Black Wallet")
    category = models.CharField(max_length=20, choices=CATEGORIES, default='others')
    description = models.TextField()
    location = models.CharField(max_length=255, help_text="Where was it lost or found?")
    image = models.ImageField(upload_to='item_images/', null=True, blank=True)
    
    # Status: False = Lost, True = Found
    is_found = models.BooleanField(default=False)
    
    # Recovery Status (Internal)
    is_recovered = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        status = "FOUND" if self.is_found else "LOST"
        return f"{status}: {self.title} by {self.user.username}"
        


class Claim(models.Model):
    # Links the item to a potential owner
    item = models.ForeignKey(Item, on_delete=models.CASCADE, related_name='claims')
    claimant = models.ForeignKey(User, on_delete=models.CASCADE)
    
    # Proof required for verification
    proof_description = models.TextField(help_text="Provide specific details only the owner would know.")
    proof_image = models.ImageField(upload_to='claim_proofs/', null=True, blank=True)
    
    # Claim Status
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Claim for {self.item.title} by {self.claimant.username}"
    


class Notification(models.Model):
    # Alerts for matches or claim updates
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Notification for {self.user.username}: {self.message[:20]}..."   