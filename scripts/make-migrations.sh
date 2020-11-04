cd ../
app_dirs=$(ls -d apps/*/ | grep -v '_' | sed 's#apps##g' | sed 's#/##g' )
./venv/bin/python manage.py makemigrations main ${app_dirs[@]}
