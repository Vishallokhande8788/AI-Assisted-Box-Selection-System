from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Product

from .models import Order
from .serializers import OrderSerializer
from .services import recommend_box


@api_view(["POST"])
def recommend_box_api(request):

    serializer = OrderSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            {
                "success": False,
                "message": "Invalid order data.",
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    order = serializer.save()

    result = recommend_box(order)

    if not result["success"]:
        return Response(
            result,
            status=status.HTTP_400_BAD_REQUEST,
        )

    box = result["box"]

    return Response(
        {
            "success": True,
            "message": result["message"],
            "recommended_box": {
                "id": box.id,
                "name": box.name,
                "cost": str(box.cost),
            },
        },
        status=status.HTTP_200_OK,
    )
@api_view(["GET"])
def product_list(request):
    products = Product.objects.all()

    data = []

    for product in products:
        data.append({
            "id": product.id,
            "name": product.name,
        })

    return Response(data)