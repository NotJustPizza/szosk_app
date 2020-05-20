cd ../
# Create coverage report for project files only
venv/bin/python3 -m coverage run --source main,apps manage.py test
venv/bin/python3 -m coverage html
