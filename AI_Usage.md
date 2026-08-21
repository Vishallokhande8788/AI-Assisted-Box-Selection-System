
### 1. AI tool used

* **ChatGPT**
* Used for technical guidance, code suggestions, debugging, and test guidance.

### 2. Key prompts I gave 
(real promps on in chatgpt chatTranscript file )

* Asked for Django/Python project setup for `box_selector`.
* Asked for `models.py` for Product, Box, Order, and OrderItem.
* Asked to use `DecimalField` and specific field names.
* Asked for the box-selection service logic.
* Asked for DRF serializers, views, URLs, admin, and seed command.
* Asked for Django/DRF test cases.
* Asked for GitHub Actions test workflow.
* Asked for help debugging test failures.
* Asked for README structure and API documentation.


### 3. Output I accepted

* Django project/app structure.
* Models using `DecimalField`.
* Box-selection service with:

  * Total weight
  * Volume check
  * 6-orientation fitting
  * Lowest cost ranking
  * Smallest volume for tied cost
  * Empty/no-fit handling
* DRF API endpoint.
* Admin registration.
* Seed data command.
* Automated tests.
* GitHub Actions workflow.

### 4. Output I rejected/modified

* Changed `FloatField` → `DecimalField`.
* Changed model field names to the required `_cm` and `_kg` names.
* Changed error handling from `ValueError` to clear result dictionaries.
* Modified `OrderSerializer` by adding an explicit `create()` method after the nested serializer error.
* Fixed URL configuration after the API test initially returned `404`.

### 5. Bugs/errors found

* **Missing `Decimal` import** in `services.py`.

  * Fixed with `from decimal import Decimal`.
* **Nested serializer error**:

  * DRF could not create `OrderItem` objects automatically.
  * Added `OrderSerializer.create()`.
* **API initially returned 404** because the endpoint URL configuration needed checking.


### 6. How I verified the code

* Ran the seed command:
  `python manage.py seed_data`
* Ran migrations:
  `python manage.py makemigrations`
  and
  `python manage.py migrate`
* Ran tests:
  `python manage.py test`
* Final result: **7 tests passed**.
* Tested the API using **cURL**.
* Checked the Django **admin panel/login** and sample data.
