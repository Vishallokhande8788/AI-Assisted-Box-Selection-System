from django.core.management.base import BaseCommand

from box_app.models import Product, Box


class Command(BaseCommand):
    help = "Create sample products and boxes"


    def handle(self, *args, **kwargs):

        Product.objects.all().delete()
        Box.objects.all().delete()

        Product.objects.create(
            name="Small Product",
            length_cm=10,
            width_cm=10,
            height_cm=5,
            weight_kg=1,
        )

        Product.objects.create(
            name="Medium Product",
            length_cm=20,
            width_cm=15,
            height_cm=10,
            weight_kg=2,
        )

        Product.objects.create(
            name="Large Product",
            length_cm=40,
            width_cm=30,
            height_cm=20,
            weight_kg=5,
        )

        Box.objects.create(
            name="Small Box",
            internal_length_cm=15,
            internal_width_cm=15,
            internal_height_cm=10,
            max_weight_kg=5,
            cost=30,
        )

        Box.objects.create(
            name="Medium Box",
            internal_length_cm=30,
            internal_width_cm=25,
            internal_height_cm=20,
            max_weight_kg=10,
            cost=50,
        )

        Box.objects.create(
            name="Large Box",
            internal_length_cm=50,
            internal_width_cm=40,
            internal_height_cm=30,
            max_weight_kg=20,
            cost=80,
        )

        self.stdout.write(
            self.style.SUCCESS("Sample data created successfully.")
        )