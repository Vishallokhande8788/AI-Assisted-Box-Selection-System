from decimal import Decimal

from django.test import TestCase
from rest_framework.test import APITestCase
from rest_framework import status

from .models import Product, Box, Order, OrderItem
from .services import recommend_box


class BoxSelectionTests(TestCase):

    def create_product(
        self,
        name="Product",
        length=10,
        width=10,
        height=10,
        weight=1,
    ):
        return Product.objects.create(
            name=name,
            length_cm=length,
            width_cm=width,
            height_cm=height,
            weight_kg=weight,
        )

    def create_box(
        self,
        name="Box",
        length=20,
        width=20,
        height=20,
        max_weight=10,
        cost=50,
    ):
        return Box.objects.create(
            name=name,
            internal_length_cm=length,
            internal_width_cm=width,
            internal_height_cm=height,
            max_weight_kg=max_weight,
            cost=cost,
        )

    def create_order(self, product, quantity=1):
        order = Order.objects.create()
        OrderItem.objects.create(
            order=order,
            product=product,
            quantity=quantity,
        )
        return order

    # 1. Simple order
    def test_simple_order(self):
        product = self.create_product()
        box = self.create_box()

        order = self.create_order(product)

        result = recommend_box(order)

        self.assertTrue(result["success"])
        self.assertEqual(result["box"], box)

    # 2. Heavy weight order
    def test_heavy_weight_order(self):
        product = self.create_product(weight=15)

        self.create_box(max_weight=10)

        order = self.create_order(product)

        result = recommend_box(order)

        self.assertFalse(result["success"])
        self.assertEqual(
            result["message"],
            "No suitable box found for this order."
        )

    # 3. Oversized item
    def test_oversized_item(self):
        product = self.create_product(
            length=100,
            width=100,
            height=100,
        )

        self.create_box(
            length=20,
            width=20,
            height=20,
        )

        order = self.create_order(product)

        result = recommend_box(order)

        self.assertFalse(result["success"])

    # 4. Rotated item fitting
    def test_rotated_item_fitting(self):
        product = self.create_product(
            length=20,
            width=10,
            height=5,
        )

        box = self.create_box(
            length=5,
            width=20,
            height=10,
        )

        order = self.create_order(product)

        result = recommend_box(order)

        self.assertTrue(result["success"])
        self.assertEqual(result["box"], box)

    # 5. Tied cost boxes
    def test_tied_cost_selects_smallest_volume(self):
        product = self.create_product(
            length=10,
            width=10,
            height=10,
        )

        large_box = self.create_box(
            name="Large Box",
            length=30,
            width=30,
            height=30,
            cost=50,
        )

        small_box = self.create_box(
            name="Small Box",
            length=15,
            width=15,
            height=15,
            cost=50,
        )

        order = self.create_order(product)

        result = recommend_box(order)

        self.assertTrue(result["success"])
        self.assertEqual(result["box"], small_box)

    # 6. Empty order
    def test_empty_order(self):
        order = Order.objects.create()

        result = recommend_box(order)

        self.assertFalse(result["success"])
        self.assertEqual(
            result["message"],
            "Order is empty."
        )


class BoxSelectionAPITests(APITestCase):

    def test_empty_order_api(self):
        # Current endpoint receives an empty items list.
        response = self.client.post(
            "/api/orders/recommend-box/",
            {
                "items": []
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertFalse(response.data["success"])