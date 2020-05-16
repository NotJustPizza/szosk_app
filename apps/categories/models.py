from django.db import models
from main.models import BaseModel, User
from apps.organisations.models import Organisation
from apps.instructors.models import InstructorProfile
from apps.vehicles.models import Vehicle


class Category(BaseModel):
    name = models.CharField(max_length=4, unique=True)
    instructors = models.ManyToManyField(
        InstructorProfile,
        through='InstructorCategory',
        through_fields=('category', 'instructor')
    )
    organisations = models.ManyToManyField(Organisation, through='OrganisationCategory')
    is_active = models.BooleanField(default=True)


class OrganisationCategory(BaseModel):
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    category = models.ForeignKey(Category, models.CASCADE)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "organisation_category"


class InstructorCategory(BaseModel):
    instructor = models.ForeignKey(InstructorProfile, models.CASCADE)
    category = models.ForeignKey(Category, models.CASCADE)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "instructor_category"


class VehicleCategories(BaseModel):
    vehicle = models.ForeignKey(Vehicle, models.CASCADE)
    category = models.ForeignKey(Category, models.CASCADE)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "vehicle_categories"


