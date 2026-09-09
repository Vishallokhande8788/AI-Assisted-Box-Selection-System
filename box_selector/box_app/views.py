from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from decimal import Decimal

from .models import Product, Box
from .serializers import ManualOrderSerializer
from .services import recommend_box_for_items


@api_view(["GET"])
def health_check(request):

    return Response({
        "status": "ok",
        "message": "Box Selector API is running.",
    })


@api_view(["GET"])
def product_list(request):

    products = Product.objects.all()

    data = []

    for product in products:

        volume = (
            product.length_cm
            * product.width_cm
            * product.height_cm
        )

        data.append({
            "id": product.id,
            "name": product.name,

            "length_cm": str(
                product.length_cm
            ),

            "width_cm": str(
                product.width_cm
            ),

            "height_cm": str(
                product.height_cm
            ),

            "weight_kg": str(
                product.weight_kg
            ),

            "volume_cm3": str(volume),
        })

    return Response(data)


@api_view(["GET"])
def box_list(request):

    boxes = Box.objects.all()

    data = []

    for box in boxes:

        volume = (
            box.internal_length_cm
            * box.internal_width_cm
            * box.internal_height_cm
        )

        data.append({

            "id": box.id,

            "name": box.name,

            "length_cm": str(
                box.internal_length_cm
            ),

            "width_cm": str(
                box.internal_width_cm
            ),

            "height_cm": str(
                box.internal_height_cm
            ),

            "max_weight_kg": str(
                box.max_weight_kg
            ),

            "cost": str(
                box.cost
            ),

            "volume_cm3": str(volume),
        })

    return Response(data)


@api_view(["POST"])
def recommend_box_api(request):

    serializer = ManualOrderSerializer(
        data=request.data
    )

    if not serializer.is_valid():

        return Response(
            {
                "success": False,
                "message": "Invalid product data.",
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    items = serializer.validated_data["items"]

    result = recommend_box_for_items(items)

    # -----------------------------------------
    # NO BOX
    # -----------------------------------------

    if not result["success"]:

        return Response(
            {
                "success": False,

                "message": result["message"],

                "order_summary": {
                    "total_weight_kg": str(
                        result.get(
                            "total_weight",
                            0
                        )
                    ),

                    "total_volume_cm3": str(
                        result.get(
                            "total_volume",
                            0
                        )
                    ),

                    "item_count": sum(
                        item["quantity"]
                        for item in items
                    ),
                },

                "items": [
                    {
                        "name": item["name"],
                        "quantity": item["quantity"],
                        "dimensions": (
                            f'{item["length_cm"]} × '
                            f'{item["width_cm"]} × '
                            f'{item["height_cm"]} cm'
                        ),
                        "weight_kg": str(
                            item["weight_kg"]
                        ),
                    }
                    for item in items
                ],
            },

            status=status.HTTP_400_BAD_REQUEST,
        )

    # -----------------------------------------
    # BOX FOUND
    # -----------------------------------------

    box = result["box"]

    return Response(
        {
            "success": True,

            "message": result["message"],

            "items": [
                {
                    "name": item["name"],
                    "quantity": item["quantity"],

                    "dimensions": (
                        f'{item["length_cm"]} × '
                        f'{item["width_cm"]} × '
                        f'{item["height_cm"]} cm'
                    ),

                    "weight_kg": str(
                        item["weight_kg"]
                    ),

                    "volume_cm3": str(
                        item["length_cm"]
                        * item["width_cm"]
                        * item["height_cm"]
                    ),
                }
                for item in items
            ],

            "order_summary": {

                "total_weight_kg": str(
                    result["total_weight"]
                ),

                "total_volume_cm3": str(
                    result["total_volume"]
                ),

                "item_count": sum(
                    item["quantity"]
                    for item in items
                ),
            },

            "recommended_box": {

                "id": box.id,

                "name": box.name,

                "dimensions": {

                    "length_cm": str(
                        box.internal_length_cm
                    ),

                    "width_cm": str(
                        box.internal_width_cm
                    ),

                    "height_cm": str(
                        box.internal_height_cm
                    ),
                },

                "max_weight_kg": str(
                    box.max_weight_kg
                ),

                "cost": str(
                    box.cost
                ),

                "volume_cm3": str(
                    result["box_volume"]
                ),

                "utilization": round(float(result["utilization"]), 2),
            },
        },

        status=status.HTTP_200_OK,
    )