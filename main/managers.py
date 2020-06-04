from django.contrib.auth.base_user import BaseUserManager


class UserManager(BaseUserManager):  # type: ignore
    use_in_migrations = True

    def __create_user(self, pesel: str, password: str, **extra_fields: int) -> object:
        if not pesel:
            raise ValueError('The given pesel must be set!')
        user = self.model(pesel=pesel, **extra_fields)
        user.set_password(password)
        user.is_active = True
        # Disabled, as we generate it programmatically
        user.created_by = None
        user.full_clean()
        user.save(using=self._db)
        return user

    def create_user(self, pesel: str, password: str, **extra_fields: int) -> object:
        extra_fields.setdefault('is_superuser', False)
        return self.__create_user(pesel, password, **extra_fields)

    def create_superuser(self, pesel: str, password: str, **extra_fields: int) -> object:
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_staff', True)

        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')

        return self.__create_user(pesel, password, **extra_fields)

