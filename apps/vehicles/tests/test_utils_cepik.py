from unittest import TestCase
from ..utils.cepik import get_voivodeship_by_id, get_vehicle


class UtilsCepikTestCase(TestCase):
    pass
    # TODO: Better implementation that will not rise so many timeouts
    #def test_voivodeship(self):
    #    voivodeship = get_voivodeship_by_id(4)
    #    self.assertEqual(voivodeship, 'KUJAWSKO-POMORSKIE')
    #    voivodeship = get_voivodeship_by_id(32)
    #    self.assertEqual(voivodeship, 'ZACHODNIOPOMORSKIE')
    #    voivodeship = get_voivodeship_by_id('XX')
    #    self.assertEqual(voivodeship, 'NIEOKREŚLONE')

    #def test_car(self):
    #    car = get_vehicle(2, '19890426', '1961')
    #    self.assertEqual(car['id'], '8847734562998')
    #    self.assertEqual(car['mark'], 'WARTBURG')
