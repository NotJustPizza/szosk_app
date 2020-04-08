# SZOSK_system

## Development

### Virtual environment setup
1. Change working directory to `szosk_system`.
2. Create and activate a virtual environment to isolate our package dependencies locally using:
   ```
   python -m venv env
   source env/bin/activate
   ```
   ```
### Installing requirements.txt
1. Change working directory to `szosk_system`.
2. Run following command:
   ```
   pip3 install -r requirements.txt
   ```

### Virtual variables setup
1. Change working directory to `szosk_system/main`.
2. Create a copy of file used for virtual variables `.env.example` called `.env`.
3. Remove hash symbols before `SECRET_KEY` and `DB`.
4. Generate own  50 characters long secret key and paste it in line after `SECRET_KEY=`. You can secret key by running following commands:
   ```
   python
   from django.core.management.utils import get_random_secret_key
   get_random_secret_key()

### Creating new migrations
1. Change working directory to `szosk_system`.
2. Run following command:
   ```
   python manage.py makemigrations
   ```

### Applying new migrations
1. Change working directory to `szosk_system`.
2. Run following command:
   ```
   python manage.py migrate
   ```
### Angular building
1. Make sure that you have Node.js newer than v12.0.
2. Change working directory to `szosk_system/apps/portal/src`.
3. Install ng using: 
   ```
   npm install ng
   ```
4. Install other dependencies using:
   ```
   npm install
   ```
5. Build assets using:
   ```
   ng build --deploy-url static/
   ```

### Collecting the static files into `STATIC_ROOT (szosk_system/static)`
1. Change working directory to `szosk_system`.
2. Run following command:
   ```
   python manage.py collectstatic
   ```

