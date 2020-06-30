import { StudentPresence } from "../components/models/student-presence";

export class Lecture {
  id: number;
  name: string;
  state: string;
  startDate: Date;
  endDate: Date;
  note: string;
}

export class LectureGroup {
  id: number;
  lectureId: number;
  students: StudentPresence[];
}
