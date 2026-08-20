from decimal import Decimal
from itertools import permutations

from .models import Box

def recommend_box(order):
    order_items = order.orderitem_set.select_related("product").all()

    # Empty order
    if not order_items.exists():
        return {
            "success": False,
            "message": "Order is empty.",
            "box": None,
        }

    total_weight = Decimal("0")
    total_volume = Decimal("0")

    for item in order_items:
        product = item.product

        total_weight += product.weight_kg * item.quantity

        product_volume = (
            product.length_cm
            * product.width_cm
            * product.height_cm
        )

        total_volume += product_volume * item.quantity

    suitable_boxes = []

    for box in Box.objects.all():

        # Weight check
        if box.max_weight_kg < total_weight:
            continue

        # Volume check
        box_volume = (
            box.internal_length_cm
            * box.internal_width_cm
            * box.internal_height_cm
        )

        if box_volume < total_volume:
            continue

        # 6-orientation check for every item
        all_items_fit = True

        box_dimensions = (
            box.internal_length_cm,
            box.internal_width_cm,
            box.internal_height_cm,
        )

        for item in order_items:
            product = item.product

            product_dimensions = (
                product.length_cm,
                product.width_cm,
                product.height_cm,
            )

            fits = any(
                all(
                    product_dimension <= box_dimension
                    for product_dimension, box_dimension
                    in zip(orientation, box_dimensions)
                )
                for orientation in permutations(product_dimensions)
            )

            if not fits:
                all_items_fit = False
                break

        if all_items_fit:
            suitable_boxes.append(box)

    # No suitable box
    if not suitable_boxes:
        return {
            "success": False,
            "message": "No suitable box found for this order.",
            "box": None,
        }

    # Lowest cost, then smallest volume
    suitable_boxes.sort(
        key=lambda box: (
            box.cost,
            box.internal_length_cm
            * box.internal_width_cm
            * box.internal_height_cm,
        )
    )

    selected_box = suitable_boxes[0]

    return {
        "success": True,
        "message": "Suitable box found.",
        "box": selected_box,
    }