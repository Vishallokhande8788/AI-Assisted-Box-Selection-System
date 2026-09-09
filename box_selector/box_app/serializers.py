from rest_framework import serializers


class ManualOrderItemSerializer(serializers.Serializer):

    name = serializers.CharField(
        max_length=100
    )

    length_cm = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=0.01
    )

    width_cm = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=0.01
    )

    height_cm = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=0.01
    )

    weight_kg = serializers.DecimalField(
        max_digits=10,
        decimal_places=3,
        min_value=0.001
    )

    quantity = serializers.IntegerField(
        min_value=1
    )


class ManualOrderSerializer(serializers.Serializer):

    items = ManualOrderItemSerializer(
        many=True,
        allow_empty=False
    )