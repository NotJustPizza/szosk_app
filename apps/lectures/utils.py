from apps.categories.models import Category
from apps.lectures.models import LectureTopic


def get_lecture_topics_tuples():
    file_path = 'apps/lectures/data/lecture_topics.txt'
    lecture_topics_tuples = []

    with open(file_path, encoding='utf8') as fp:
        for _, line in enumerate(fp):
            line_split = line.split('|', maxsplit=1)

            category = line_split[0].strip()
            topic = line_split[1].strip()

            lecture_topics_tuples.append((category, topic))

    return lecture_topics_tuples


def populate_lecture_topics():
    category_objects = []
    lecture_topic_objects = []

    for (category, topic) in get_lecture_topics_tuples():
        category_matches = [c for c in category_objects if c.name == category]

        if len(category_matches) > 0:
            category_object = category_matches[0]
        else:
            try:
                category_object = Category.objects.get(name=category)
            except Category.DoesNotExist:
                category_object = Category(name=category)

        lecture_topic = LectureTopic(name=topic, category=category_object)

        if len(category_matches) == 0:
            category_objects.append(category_object)

        lecture_topic_objects.append(lecture_topic)

    Category.objects.bulk_create(category_objects)
    LectureTopic.objects.bulk_create(lecture_topic_objects)
