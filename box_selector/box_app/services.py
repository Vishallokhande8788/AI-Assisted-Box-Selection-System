from decimal import Decimal
from itertools import permutations

from .models import Box


def product_fits_in_box(product, box):
    """
    Check whether a product can fit inside a box
    in any possible orientation.
    """

    product_dimensions = (
        Decimal(str(product["length_cm"])),
        Decimal(str(product["width_cm"])),
        Decimal(str(product["height_cm"])),
    )

    box_dimensions = (
        box.internal_length_cm,
        box.internal_width_cm,
        box.internal_height_cm,
    )

    for orientation in permutations(product_dimensions):
        if all(
            product_dimension <= box_dimension
            for product_dimension, box_dimension
            in zip(orientation, box_dimensions)
        ):
            return True

    return False


def recommend_box_for_items(items):
    """
    Recommend the lowest-cost suitable box.

    Priority:
    1. Weight capacity
    2. Total volume
    3. Product dimensions
    4. Lowest cost
    5. Smallest volume if cost is equal
    """

    if not items:
        return {
            "success": False,
            "message": "Order is empty.",
            "box": None,
        }

    total_weight = Decimal("0")
    total_volume = Decimal("0")

    for item in items:

        quantity = int(item["quantity"])

        weight = Decimal(str(item["weight_kg"]))

        length = Decimal(str(item["length_cm"]))
        width = Decimal(str(item["width_cm"]))
        height = Decimal(str(item["height_cm"]))

        product_volume = (
            length * width * height
        )

        total_weight += weight * quantity
        total_volume += product_volume * quantity

    suitable_boxes = []

    for box in Box.objects.all():

        # -----------------------------------------
        # Weight check
        # -----------------------------------------

        if box.max_weight_kg < total_weight:
            continue

        # -----------------------------------------
        # Volume check
        # -----------------------------------------

        box_volume = (
            box.internal_length_cm
            * box.internal_width_cm
            * box.internal_height_cm
        )

        if box_volume < total_volume:
            continue

        # -----------------------------------------
        # Dimension / orientation check
        # -----------------------------------------

        all_items_fit = True

        for item in items:

            if not product_fits_in_box(item, box):
                all_items_fit = False
                break

        if not all_items_fit:
            continue

        suitable_boxes.append(box)

    # -----------------------------------------
    # No suitable box
    # -----------------------------------------

    if not suitable_boxes:
        return {
            "success": False,
            "message": (
                "No suitable box is available "
                "for these dimensions and weight."
            ),
            "box": None,
            "total_weight": total_weight,
            "total_volume": total_volume,
        }

    # -----------------------------------------
    # Lowest cost first
    # Smallest volume if cost is same
    # -----------------------------------------

    suitable_boxes.sort(
        key=lambda box: (
            box.cost,
            (
                box.internal_length_cm
                * box.internal_width_cm
                * box.internal_height_cm
            ),
        )
    )

    selected_box = suitable_boxes[0]

    box_volume = (
        selected_box.internal_length_cm
        * selected_box.internal_width_cm
        * selected_box.internal_height_cm
    )

    utilization = (
        total_volume / box_volume * Decimal("100")
    )

    return {
        "success": True,
        "message": "Suitable box found.",
        "box": selected_box,
        "total_weight": total_weight,
        "total_volume": total_volume,
        "box_volume": box_volume,
        "utilization": utilization,
    }


def recommend_box(order):
    """
    Backward-compatible function for existing tests.

    Converts database OrderItems into the format
    used by the recommendation engine.
    """

    order_items = (
        order.orderitem_set
        .select_related("product")
        .all()
    )

    items = []

    for order_item in order_items:

        product = order_item.product

        items.append({
            "name": product.name,
            "length_cm": product.length_cm,
            "width_cm": product.width_cm,
            "height_cm": product.height_cm,
            "weight_kg": product.weight_kg,
            "quantity": order_item.quantity,
        })

    return recommend_box_for_items(items)