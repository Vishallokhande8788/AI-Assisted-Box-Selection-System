from django.db import models


class Product(models.Model):
    name = models.CharField(max_length=100)
    length_cm = models.DecimalField(max_digits=10, decimal_places=2)
    width_cm = models.DecimalField(max_digits=10, decimal_places=2)
    height_cm = models.DecimalField(max_digits=10, decimal_places=2)
    weight_kg = models.DecimalField(max_digits=10, decimal_places=3)

    def __str__(self):
        return self.name


class Box(models.Model):
    name = models.CharField(max_length=100)
    internal_length_cm = models.DecimalField(max_digits=10, decimal_places=2)
    internal_width_cm = models.DecimalField(max_digits=10, decimal_places=2)
    internal_height_cm = models.DecimalField(max_digits=10, decimal_places=2)
    max_weight_kg = models.DecimalField(max_digits=10, decimal_places=3)
    cost = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return self.name


class Order(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order {self.id}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f"{self.product.name} x {self.quantity}"