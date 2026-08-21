

````markdown
# AI-Assisted Box Selection System

A small Django and Django REST Framework project that recommends the most suitable shipping box for an order.

Each product has dimensions and weight. Each box has internal dimensions, maximum weight capacity, and cost.

The system checks the order and recommends a suitable box based on:

- Total weight
- Total volume
- Product dimensions
- 6 possible product orientations
- Lowest box cost
- Smallest box volume when costs are equal

## Technologies Used

- Python
- Django
- Django REST Framework
- SQLite
- GitHub Actions

## Project Structure

```text
box_selector/
│
├── manage.py
├── requirements.txt
│
├── config/
│
├── box_app/
│   ├── migrations/
│   ├── models.py
│   ├── serializers.py
│   ├── services.py
│   ├── views.py
│   ├── urls.py
│   ├── admin.py
│   └── tests.py
│
└── .github/
    └── workflows/
        └── tests.yml
````

## Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd box_selector
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

### 3. Activate the virtual environment

Windows:

```bash
venv\Scripts\activate
```

Linux/macOS:

```bash
source venv/bin/activate
```

### 4. Install requirements

```bash
pip install -r requirements.txt
```

### 5. Create database migrations

```bash
python manage.py makemigrations
```

### 6. Apply migrations

```bash
python manage.py migrate
```

### 7. Add sample data

The project includes a seed command that creates sample products and boxes.

```bash
python manage.py seed_data
```

You should see:

```text
Sample data created successfully.
```

## Run the Project

Start the Django development server:

```bash
python manage.py runserver
```

The server will normally run at:

```text
http://127.0.0.1:8000/
```

## API Endpoint

### Recommend a Box

**Method:**

```text
POST
```

**Endpoint:**

```text
/api/orders/recommend-box/
```

Full URL:

```text
http://127.0.0.1:8000/api/orders/recommend-box/
```

### Request

The API accepts products and their quantities.

Example:

```json
{
    "items": [
        {
            "product": 1,
            "quantity": 1
        }
    ]
}
```

### cURL Example

```bash
curl -X POST http://127.0.0.1:8000/api/orders/recommend-box/ \
-H "Content-Type: application/json" \
-d "{\"items\":[{\"product\":1,\"quantity\":1}]}"
```

### Example Successful Response

```json
{
    "success": true,
    "message": "Suitable box found.",
    "recommended_box": {
        "id": 1,
        "name": "Small Box",
        "cost": "30.00"
    }
}
```

### No Suitable Box

If the product is too large or too heavy for all available boxes, the API returns a clear message.

Example:

```json
{
    "success": false,
    "message": "No suitable box found for this order.",
    "box": null
}
```

### Empty Order

For an empty order, the system returns:

```json
{
    "success": false,
    "message": "Order is empty.",
    "box": null
}
```

## How Box Selection Works

The system follows these steps:

1. Get the products in the order.
2. Calculate the total weight.
3. Calculate the total product volume.
4. Check each available box.
5. Reject boxes that cannot support the total weight.
6. Reject boxes that do not have enough volume.
7. Check whether every product can fit inside the box.
8. Check all 6 possible orientations of each product.
9. Keep only suitable boxes.
10. Select the box with the lowest cost.
11. If two boxes have the same cost, select the box with the smaller volume.

## Running Tests

Run all Django tests with:

```bash
python manage.py test
```

The project contains tests for:

* Simple order
* Heavy weight order
* Oversized item
* Rotated item fitting
* Same-cost boxes
* Empty order
* Empty-order API request

Expected result:

```text
Ran 7 tests

OK
```

## GitHub Actions

The project also includes GitHub Actions.

Tests are automatically run when code is pushed to GitHub or when a pull request is created.

Workflow file:

```text
.github/workflows/tests.yml
```

## Sample Data

The seed command creates sample products and boxes for testing:

```bash
python manage.py seed_data
```

This makes it easy to test the box recommendation API without manually entering data.

## License

This project was created as part of a Python/Django developer hiring assignment.

```

This README covers the assignment's requested project, setup, testing, and API information while keeping the language simple. The assignment itself specifically asks for a `README.md`, test cases, and test-run output. :contentReference[oaicite:0]{index=0}
```
