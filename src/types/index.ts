export interface Activity {
  id: number;
  title: string;
  status: string;
  startDate: Date;
  endDate: Date;
  location: string;
  instructors: Instructor[];
  hours: number;
  studentsCount: number;
  rating: number;

  host: Organization;
  executor: Organization;

  hostName: string;
  executorName: string;
  type: ActivityType;
  domain: ActivityDomain | null;

  traineesCount: number;
  instructorRating: number;
  parent: Activity | null;
  children: Activity[];

  activityTrainees: ActivityTrainee[];
}

export interface Instructor {
  id: number;
  name: string;
  email?: string;
  phone: string;

  rating?: number;
  avgRating?: number;
  activityCount?: number;
  hours?: number;
  organization?: Organization | null;
}
export interface ActivityType {
  id: number;
  name: string;
  isHaveRating: boolean;
  instructorName: string;
  traineeName: string;
  iconName: string;
}

export interface Organization {
  id: number;
  name: string;
  hostedCount?: number;
  executedCount?: number;
  instructorsCount?: number;
}

export interface Trainee {
  id: number;
  name: string;
  phone: string;
  address: string;
  employer: string;
  type: "موظف" | "ضابط" | "عضو نيابة" | "أخرى";
  traineeType: TraineeType;
  payGrade:
    | "محامي عام من الفئة أ"
    | "محامي عام من الفئة ب"
    | "رئيس نيابة"
    | "نائب نيابة من الدرجة الأولى"
    | "نائب نيابة من الدرجة الثانية"
    | "وكيل نيابة من الدرجة الأولى"
    | "وكيل نيابة من الدرجة الثانية"
    | "وكيل نيابة من الدرجة الثالثة"
    | "مساعد نيابة"
    | "معاون نيابة"
    | "أخرى";
  rating: number;
  notes: string;
  activityCount: number;
  isChangedPayGrade?: boolean;
  isChangedEmployer?: boolean;
  workplaceId?: number | null;
  workplace?: Workplace | null;
  noteFlag?: NoteFlag;
}

export type NoteFlag = "deceased" | "seconded" | "transferred" | "other" | null;

/** separate trees: النيابات / مركز البحوث الجنائية والتدريب / جهات العمل الأخرى */
export type WorkplaceCategory = "prosecution" | "center" | "other";

/** labels, in display order */
export const WORKPLACE_CATEGORIES: Record<WorkplaceCategory, string> = {
  prosecution: "النيابات",
  center: "مركز البحوث الجنائية والتدريب",
  other: "جهات العمل الأخرى",
};

export const WORKPLACE_CATEGORY_KEYS = Object.keys(
  WORKPLACE_CATEGORIES,
) as WorkplaceCategory[];

export const isWorkplaceCategory = (v: unknown): v is WorkplaceCategory =>
  typeof v === "string" && (WORKPLACE_CATEGORY_KEYS as string[]).includes(v);

/** the tree of a trainee type: its setting, else النيابات for members (pay grade), else the others */
export const categoryForTraineeType = (
  type?: Pick<TraineeType, "hasPayGrade" | "workplaceCategory"> | null,
): WorkplaceCategory =>
  type?.workplaceCategory ?? (type && !type.hasPayGrade ? "other" : "prosecution");

export interface Workplace {
  id: number;
  name: string;
  parentId: number | null;
  category: WorkplaceCategory;
  needsReview?: boolean;
  traineesCount?: number;
  path?: string;
  aliases?: { id: number; name: string }[];
}

export interface WorkplaceNode extends Workplace {
  totalTraineesCount: number;
  path: string;
  children: WorkplaceNode[];
}

export interface TraineeType {
  id: number;
  name: string;
  traineeCount?: number;
  hasPayGrade: boolean;
  /** null => automatic (by pay grade) */
  workplaceCategory?: WorkplaceCategory | null;
}

export interface ActivityTrainee {
  id: number;
  trainee: Trainee;
  activity: Activity;
  rating: number;
  traineeEmployer: string;
  traineePayGrade:
    | "محامي عام من الفئة أ"
    | "محامي عام من الفئة ب"
    | "رئيس نيابة"
    | "نائب نيابة من الدرجة الأولى"
    | "نائب نيابة من الدرجة الثانية"
    | "وكيل نيابة من الدرجة الأولى"
    | "وكيل نيابة من الدرجة الثانية"
    | "وكيل نيابة من الدرجة الثالثة"
    | "مساعد نيابة"
    | "معاون نيابة"
    | "أخرى";
}

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  isLoggedIn: boolean;
  isActive: boolean;
  role: Role;
}

export interface PaginatedData<T> {
  status: string;
  data: T[];
  currentPage: number;
  lastPage: number;
  totalCount: number;
}

export interface Statistics {
  activitiesCount: number;
  organizationsCount: number;
  instructorsCount: number;
  traineesCount: number;
}

export interface ActivityDomain {
  id: number;
  name: string;
  description: string;
}

export const Roles = {
  admin: "مدير النظام",
  moderator: "مشرف",
};

export type Role = keyof typeof Roles;

export const RolesCollection = Object.keys(Roles) as Role[];
