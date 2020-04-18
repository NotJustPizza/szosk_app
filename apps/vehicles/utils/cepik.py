from django.core.cache import cache
import requests
from collections import defaultdict
from main.settings import CEPIK

REQ_URL = CEPIK['request']['url']
REQ_TIMEOUT = CEPIK['request']['timeout']
CAR_CACHE_TIMEOUT = CEPIK['cache']['timeouts']['car']
VOIVODESHIP_CACHE_TIMEOUT = CEPIK['cache']['timeouts']['voivodeship']


def get_endpoint(endpoint: str) -> requests.Response:
    # Silence SSL issues
    requests.packages.urllib3.disable_warnings()
    requests.packages.urllib3.util.ssl_.DEFAULT_CIPHERS += 'HIGH:!DH:!aNULL'
    response = requests.get(f'{REQ_URL}/{endpoint}', timeout=REQ_TIMEOUT, verify=False)

    return response


def get_all_voivodeships() -> dict:
    voivodeships = cache.get('voivodeships')

    if voivodeships is None:
        json = get_endpoint('slowniki/wojewodztwa').json()
        data = json['data']['attributes']['dostepne-rekordy-slownika']

        voivodeships = {}

        for record in data:
            key = record['klucz-slownika']
            value = record['wartosc-slownika']
            voivodeships[key] = value

        cache.set('voivodeships', voivodeships, VOIVODESHIP_CACHE_TIMEOUT)

    return voivodeships


def get_voivodeship_by_id(voivodeship_id) -> str:
    # Convert to string and fill zeros to match format
    voivodeship_id = str(voivodeship_id).zfill(2)
    return get_all_voivodeships()[voivodeship_id]


def get_vehicle(voivodeship_id, first_register_date, production_date):
    attr_map = {
        'data-wprowadzenia-danych': 'data_input_date',
        'kategoria-pojazdu': 'category',
        'liczba-miejsc-ogolem': 'seats',
        'marka': 'mark',
        'model': 'model',
        'nazwa-producenta': 'producent',
        'srednie-zuzycie-paliwa': 'fuel_usage_avg',
        'rodzaj-paliwa': 'fuel_type',
        'typ': 'type',
        'hak': 'hook'
    }

    attr_query = ''

    for field in attr_map:
        attr_query += f'&fields={field}'

    # Convert to string and fill zeros to match API format
    voivodeship_id = str(voivodeship_id).zfill(2)

    json = get_endpoint(f'pojazdy?wojewodztwo={voivodeship_id}'
                        f'&data-od={first_register_date}'
                        f'&data-do={first_register_date}'
                        f'&filter[rok-produkcji]={production_date}'
                        f'&typ-daty=2&limit=2'
                        f'{attr_query}'
                        ).json()

    # Return none if attribute is not set
    car = defaultdict(lambda: None)

    if len(json['data']) == 1:
        data = json['data'][0]
        attr = data['attributes']

        car['id'] = data['id']

        # Map API data
        for key, value in attr.items():
            if key in attr_map:
                car[attr_map[key]] = value

    return car
