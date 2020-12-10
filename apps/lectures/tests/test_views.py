from dateutil import tz
from rest_framework import status

from apps.lectures.utils import populate_lecture_topics
from main.settings import TIME_ZONE
from main.tests.utils.cases import ViewSetTestCase
from apps.lectures.models import Lecture, LectureAttendance, LectureTopic


# TODO: Add Trailers to tests
class LectureViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.superuser, _ = self.create_superuser()
        self.student = self.create_student()
        self.instructor = self.create_instructor()
        self.organisation = self.create_organisation()
        self.group = self.create_lecture_group(organisation=self.organisation)

    def _assert_request_helper(self, request_type, url):
        resp, lecture = getattr(self, request_type + '_request_with_object_asserts')(
            url,
            Lecture,
            data={
                'name': self.fake.text(max_nb_chars=20),
                'group': self.group.uuid,
                'instructor': self.instructor.uuid,
                'attendants': [
                    self.student.uuid
                ],
                'start_date': self.fake.date_time(tzinfo=tz.gettz(TIME_ZONE)),
                'end_date': self.fake.date_time(tzinfo=tz.gettz(TIME_ZONE)),
                'is_finalized': False
            },
            skip_asserts=['attendants'],
            auth_user=self.superuser
        )
        self.assertEqual(resp.data['attendants'][0], lecture.attendants.first().uuid)

    def test_create_lecture(self):
        self._assert_request_helper('post', '/api/v1/lectures/')

    def test_update_lecture(self):
        lecture = self.create_lecture()
        self._assert_request_helper('put', f'/api/v1/lectures/{lecture.uuid}/')

    def test_update_partial_lecture(self):
        lecture = self.create_lecture()
        self._assert_request_helper('patch', f'/api/v1/lectures/{lecture.uuid}/')

    def test_list_lectures(self, filters=None, auth_user=None):
        # We always need at least on lecture
        lecture = self.create_lecture(
            group=self.group,
            instructor=self.instructor
        )

        if auth_user is None:
            auth_user = self.superuser

        if filters is not None:
            # We add second lecture to check if filter works
            lecture = self.create_lecture(**filters)

        self.create_lecture_attendance(lecture, self.student)

        resp = self.get_request(f'/api/v1/lectures/{self.create_filters_query(filters)}', auth_user=auth_user)
        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 1)
        # TODO: Make each test remove tested property and check if there is no left at the end of test
        self.assertCompareDictWithObject(
            resp.data[0], lecture,
            {
                'uuid': 'uuid',
                'group': 'group.uuid',
                'instructor': 'instructor.uuid',
                'is_finalized': 'is_finalized',
            }
        )
        self.assertEqual(resp.data[0]['attendants'][0], self.student.uuid)
        self.assertEqual(resp.data[0]['start_date'], lecture.formatted_date('start_date'))
        self.assertEqual(resp.data[0]['end_date'], lecture.formatted_date('end_date'))
        self.assertFalse(lecture.is_finalized)

        return lecture, resp

    def test_list_group_lectures(self):
        self.test_list_lectures(filters={'group': self.create_lecture_group()})

    def test_list_instructor_lectures(self):
        self.test_list_lectures(filters={'instructor': self.create_instructor()})

    def atest_list_lectures_as_employee(self):
        employee = self.create_employee()
        self.create_user_organisation(employee.user, self.organisation)
        self.create_employee_permission(employee, self.organisation, 'view_lecture')

        self.test_list_lectures(auth_user=employee.user)

    def test_list_lectures_as_student(self):
        self.test_list_lectures(auth_user=self.student.user)


class LectureTopicViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.superuser, _ = self.create_superuser()
        self.category = self.create_category()

    def test_create_lecture_topic(self):
        self.post_request_with_object_asserts(
            f'/api/v1/lecture-topics/',
            LectureTopic,
            data={
                'name': self.fake.text(max_nb_chars=20),
                'category': self.category.uuid
            },
            auth_user=self.superuser
        )

    def test_list_lecture_topics(self):
        resp = self.get_request(f'/api/v1/lecture-topics/', auth_user=self.superuser)
        self.assertEqual(len(resp.data), 0)

        # Populate topics from file
        populate_lecture_topics()

        resp = self.get_request(f'/api/v1/lecture-topics/', auth_user=self.superuser)
        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertGreater(len(resp.data), 0)
