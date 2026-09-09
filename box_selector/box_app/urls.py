


from django.urls import path
from .views import recommend_box_api

urlpatterns = [
    path(
        "orders/recommend-box/",
        recommend_box_api,
        name="recommend-box",
    ),
]
from django.urls import path

from .views import (
    product_list,
    recommend_box_api,
)

urlpatterns = [

    path(
        "products/",
        product_list,
        name="product-list",
    ),

    path(
        "orders/recommend-box/",
        recommend_box_api,
        name="recommend-box",
    ),

]