from django.urls import path

from .views import (
    health_check,
    product_list,
    box_list,
    recommend_box_api,
)


urlpatterns = [

    path(
        "health/",
        health_check,
        name="health-check",
    ),

    path(
        "products/",
        product_list,
        name="product-list",
    ),

    path(
        "boxes/",
        box_list,
        name="box-list",
    ),

    path(
        "orders/recommend-box/",
        recommend_box_api,
        name="recommend-box",
    ),
]